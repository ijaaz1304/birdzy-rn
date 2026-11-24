package com.birdcrop
import android.graphics.Bitmap
import android.graphics.ImageDecoder
import android.os.Build
import android.provider.MediaStore
import android.net.Uri
import com.facebook.react.bridge.*
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.Executors

class BirdCropModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    override fun getName(): String = "BirdCrop"
    private val worker = Executors.newSingleThreadExecutor()

    private fun getImageBitmap(uri: String): Bitmap {
      val source = Uri.parse(if (uri.startsWith("/")) "file://$uri" else uri)
      return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        ImageDecoder.decodeBitmap(ImageDecoder.createSource(reactContext.contentResolver, source)) { decoder, _, _ ->
          decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
        }
      } else MediaStore.Images.Media.getBitmap(reactContext.contentResolver, source)
    }

    private fun saveJpeg(bitmap: Bitmap, quality: Int): String {
      val file = File.createTempFile("edited_crop_", ".jpg", reactContext.cacheDir)
      FileOutputStream(file).use { stream ->
        check(bitmap.compress(Bitmap.CompressFormat.JPEG, quality, stream)) { "JPEG export failed" }
      }
      return Uri.fromFile(file).toString()
    }

    override fun invalidate() {
      worker.shutdown()
      super.invalidate()
    }

  @ReactMethod
  fun exportEditedCrop(imageURI: String, options: com.facebook.react.bridge.ReadableMap, promise: Promise) {
    worker.execute {
      val bitmaps = mutableListOf<Bitmap>()
      try {
        fun number(key: String, fallback: Double): Double =
          if (options.hasKey(key) && !options.isNull(key)) options.getDouble(key) else fallback
        val original = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) getImageBitmap(imageURI)
          else {
            val uri = Uri.parse(imageURI)
            val bitmap = MediaStore.Images.Media.getBitmap(reactContext.contentResolver, uri)
            val exif = reactContext.contentResolver.openInputStream(uri)?.use { android.media.ExifInterface(it) }
            val orientation = exif?.getAttributeInt(android.media.ExifInterface.TAG_ORIENTATION, 1) ?: 1
            val matrix = android.graphics.Matrix().apply {
              when (orientation) {
                2 -> postScale(-1f, 1f)
                3 -> postRotate(180f)
                4 -> postScale(1f, -1f)
                5 -> { postRotate(90f); postScale(-1f, 1f) }
                6 -> postRotate(90f)
                7 -> { postRotate(270f); postScale(-1f, 1f) }
                8 -> postRotate(270f)
              }
            }
            val oriented = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
            if (oriented !== bitmap) bitmap.recycle()
            oriented
          }
        bitmaps.add(original)
        val turns = ((number("turns", 0.0).toInt() % 4) + 4) % 4
        val rotated = Bitmap.createBitmap(original, 0, 0, original.width, original.height,
          android.graphics.Matrix().apply { postRotate(turns * 90f) }, true)
        if (rotated !== original) bitmaps.add(rotated)
        val x = (number("x", 0.0).coerceIn(0.0, 1.0) * rotated.width).toInt().coerceIn(0, rotated.width - 1)
        val y = (number("y", 0.0).coerceIn(0.0, 1.0) * rotated.height).toInt().coerceIn(0, rotated.height - 1)
        val w = (number("width", 1.0) * rotated.width).toInt().coerceIn(1, rotated.width - x)
        val h = (number("height", 1.0) * rotated.height).toInt().coerceIn(1, rotated.height - y)
        val cropped = Bitmap.createBitmap(rotated, x, y, w, h)
        if (bitmaps.none { it === cropped }) bitmaps.add(cropped)
        val maxSide = number("maxSide", 1920.0).coerceIn(1.0, 4096.0)
        val scale = minOf(1.0, maxSide / maxOf(w, h))
        val output = Bitmap.createScaledBitmap(cropped, maxOf(1, (w * scale).toInt()), maxOf(1, (h * scale).toInt()), true)
        if (bitmaps.none { it === output }) bitmaps.add(output)
        val uri = saveJpeg(output, (number("quality", 1.0).coerceIn(0.1, 1.0) * 100).toInt())
        promise.resolve(Arguments.createMap().apply {
          putString("path", uri); putInt("width", output.width); putInt("height", output.height); putString("mime", "image/jpeg")
        })
      } catch (t: Throwable) {
        promise.reject("CropExport", t.message, t)
      } finally {
        bitmaps.forEach { if (!it.isRecycled) it.recycle() }
      }
    }
  }


}

import Foundation
import UIKit
import React

@objc(BirdCrop)
class BirdCrop: NSObject {
  @objc static func requiresMainQueueSetup() -> Bool { false }

  @objc(exportEditedCrop:options:withResolver:withRejecter:)
  func exportEditedCrop(_ uri: String, options: NSDictionary,
                        resolve: @escaping RCTPromiseResolveBlock,
                        reject: @escaping RCTPromiseRejectBlock) {
    renderEditedCrop(uri, options: options) { result in
      if let error = result["error"] as? String { reject("CropExport", error, nil) }
      else { resolve(result) }
    }
  }

  private func renderEditedCrop(_ imageURI: String, options: NSDictionary,
                               completion: @escaping (NSDictionary) -> Void) {
    let parameters = ["turns", "x", "y", "width", "height", "maxSide", "quality"].reduce(into: [String: Double]()) { result, key in
      if let value = options[key] as? NSNumber { result[key] = value.doubleValue }
    }
    DispatchQueue.global(qos: .userInitiated).async {
      autoreleasepool {
        do {
          let url = imageURI.hasPrefix("file://") ? URL(string: imageURI) : URL(fileURLWithPath: imageURI)
          guard let path = url?.path, let image = UIImage(contentsOfFile: path) else {
            throw NSError(domain: "CropExport", code: 1)
          }
          let turns = ((Int(parameters["turns"] ?? 0)) % 4 + 4) % 4
          let w = image.size.width; let h = image.size.height
          let rotated = CGSize(width: turns % 2 == 0 ? w : h, height: turns % 2 == 0 ? h : w)
          func number(_ key: String, _ fallback: Double) -> CGFloat {
            CGFloat(parameters[key] ?? fallback)
          }
          let x = min(1, max(0, number("x", 0))) * rotated.width
          let y = min(1, max(0, number("y", 0))) * rotated.height
          let cw = min(rotated.width - x, number("width", 1) * rotated.width)
          let ch = min(rotated.height - y, number("height", 1) * rotated.height)
          guard cw > 0, ch > 0 else { throw NSError(domain: "CropExport", code: 2) }
          let maxSide = min(4096, max(1, number("maxSide", 4096)))
          let scale = min(1, maxSide / max(cw, ch))
          let output = CGSize(width: max(1, (cw * scale).rounded()), height: max(1, (ch * scale).rounded()))
          let format = UIGraphicsImageRendererFormat(); format.scale = 1; format.opaque = true
          let renderer = UIGraphicsImageRenderer(size: output, format: format)
          let result = renderer.image { ctx in
            UIColor.white.setFill(); ctx.fill(CGRect(origin: .zero, size: output))
            let c = ctx.cgContext
            c.scaleBy(x: output.width / cw, y: output.height / ch)
            c.translateBy(x: -x, y: -y)
            c.translateBy(x: rotated.width / 2, y: rotated.height / 2)
            c.rotate(by: CGFloat(turns) * .pi / 2)
            // UIImage.draw applies EXIF orientation, including mirrored photos.
            image.draw(in: CGRect(x: -w / 2, y: -h / 2, width: w, height: h))
          }
          let destination = FileManager.default.temporaryDirectory.appendingPathComponent("crop_\(UUID().uuidString).jpg")
          guard let data = result.jpegData(compressionQuality: min(1, max(0.1, number("quality", 1.0)))) else {
            throw NSError(domain: "CropExport", code: 3)
          }
          try data.write(to: destination, options: .atomic)
          DispatchQueue.main.async { completion(["path": destination.absoluteString, "width": Int(output.width), "height": Int(output.height), "mime": "image/jpeg"]) }
        } catch {
          DispatchQueue.main.async { completion(["error": error.localizedDescription]) }
        }
      }
    }
  }

}

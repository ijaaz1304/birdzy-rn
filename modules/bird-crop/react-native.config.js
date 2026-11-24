module.exports = {
  dependency: {
    platforms: {
      ios: { podspecPath: "./bird-crop.podspec" },
      android: {
        sourceDir: "./android",
        packageImportPath: "import com.birdcrop.BirdCropPackage;",
        packageInstance: "new BirdCropPackage()",
      },
    },
  },
};

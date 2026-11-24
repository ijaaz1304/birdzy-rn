/**
 * React Native Configuration
 * Configures assets and fonts for the project
 */

const path = require("path");
module.exports = {
  dependencies: {
    "bird-crop": { root: path.resolve(__dirname, "modules/bird-crop") },
  },
  project: {
    ios: {},
    android: {},
  },
  assets: [
    "./src/assets/common/fonts/",
    "./node_modules/react-native-vector-icons/Fonts/",
  ],
};

import fs from "fs";
import path from "path";

describe("Camera stack entry / tab hide", () => {
  it("starts Camera stack on CameraMain to avoid Gate race", () => {
    const source = fs.readFileSync(
      path.join(__dirname, "../../src/navigation/CameraStack.tsx"),
      "utf8"
    );
    expect(source).toMatch(/initialRouteName\s*=\s*["']CameraMain["']/);
  });

  it("hides tab bar on SoundNoMatch and Camera BirdDetails", () => {
    const source = fs.readFileSync(
      path.join(__dirname, "../../src/navigation/MainTabs.tsx"),
      "utf8"
    );
    expect(source).toMatch(/SoundNoMatch/);
    expect(source).toMatch(/Camera:[\s\S]*BirdDetails/);
  });
});

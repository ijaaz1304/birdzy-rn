import fs from "fs";
import path from "path";

describe("Sound results menu Android Back", () => {
  it("Possible Matches closes menu before navigating", () => {
    const source = fs.readFileSync(
      path.join(
        __dirname,
        "../../src/features/camera/screens/OtherPossibleMatchesScreen.tsx"
      ),
      "utf8"
    );
    expect(source).toMatch(/enabled:\s*showMenu/);
    expect(source).toMatch(/setShowMenu\(false\)/);
    expect(source).toMatch(/priority:\s*10/);
  });

  it("SoundNoMatch closes menu before navigating", () => {
    const source = fs.readFileSync(
      path.join(
        __dirname,
        "../../src/features/camera/screens/SoundNoMatchScreen.tsx"
      ),
      "utf8"
    );
    expect(source).toMatch(/enabled:\s*showMenu/);
    expect(source).toMatch(/setShowMenu\(false\)/);
    expect(source).toMatch(/priority:\s*10/);
  });
});

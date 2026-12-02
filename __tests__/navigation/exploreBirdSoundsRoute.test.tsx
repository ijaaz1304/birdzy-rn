import fs from "fs";
import path from "path";
import type { ExploreStackParamList } from "../../src/navigation/types";

describe("ExploreStack BirdSounds registration", () => {
  it("types and stack source register BirdSounds for View all", () => {
    const routeName: keyof ExploreStackParamList = "BirdSounds";
    expect(routeName).toBe("BirdSounds");

    const stackSource = fs.readFileSync(
      path.join(__dirname, "../../src/navigation/ExploreStack.tsx"),
      "utf8"
    );
    expect(stackSource).toContain('name="BirdSounds"');
    expect(stackSource).toContain("BirdSoundsScreen");
  });
});

import fs from "fs";
import path from "path";

describe("MainTabs Android back policy", () => {
  it("uses history backBehavior so Android Back walks prior tabs", () => {
    const source = fs.readFileSync(
      path.join(__dirname, "../../src/navigation/MainTabs.tsx"),
      "utf8"
    );
    expect(source).toMatch(/backBehavior\s*=\s*["']history["']/);
  });
});

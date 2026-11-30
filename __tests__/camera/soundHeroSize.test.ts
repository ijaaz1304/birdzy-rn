import { getSoundHeroSize } from "../../src/features/camera/soundHeroSize";

describe("sound-identify hero under font scaling", () => {
  test("exact Figma 219×168 at default and slightly larger text", () => {
    expect(getSoundHeroSize(1)).toEqual({ width: 219, height: 168 });
    expect(getSoundHeroSize(1.2)).toEqual({ width: 219, height: 168 });
  });

  test("shrinks proportionally (aspect kept) as text grows", () => {
    const { width, height } = getSoundHeroSize(1.5);
    expect(width).toBe(175);
    expect(height).toBe(134);
    expect(width / height).toBeCloseTo(219 / 168, 1);
  });

  test("stops at 60% of the Figma size", () => {
    expect(getSoundHeroSize(2)).toEqual({ width: 131, height: 101 });
    expect(getSoundHeroSize(3)).toEqual({ width: 131, height: 101 });
  });
});

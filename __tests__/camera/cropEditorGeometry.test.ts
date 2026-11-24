import {
  cropGeometry,
  INITIAL_CROP,
} from "../../src/features/camera/cropEditor/geometry";

describe("crop viewport to exported pixels", () => {
  it("centres a square crop without stretching a portrait image", () => {
    const { rect } = cropGeometry(
      { width: 3000, height: 4000 },
      335,
      INITIAL_CROP
    );
    expect(rect.x).toBeCloseTo(0);
    expect(rect.y).toBeCloseTo(0.125);
    expect(rect.width * 3000).toBeCloseTo(rect.height * 4000);
  });
  it.each([0, 1, 2, 3])(
    "keeps the complete crop within rotated image bounds at turn %i",
    (turns) => {
      for (const x of [-10000, 0, 10000])
        for (const y of [-10000, 0, 10000]) {
          const { rect } = cropGeometry({ width: 4000, height: 3000 }, 335, {
            turns,
            zoom: 2,
            x,
            y,
          });
          expect(rect.x).toBeGreaterThanOrEqual(-1e-10);
          expect(rect.y).toBeGreaterThanOrEqual(-1e-10);
          expect(rect.x + rect.width).toBeLessThanOrEqual(1 + 1e-10);
          expect(rect.y + rect.height).toBeLessThanOrEqual(1 + 1e-10);
          const w = turns % 2 ? 3000 : 4000;
          const h = turns % 2 ? 4000 : 3000;
          expect(rect.width * w).toBeCloseTo(rect.height * h);
        }
    }
  );
  it("exports the same normalized region at different screen widths", () => {
    const a = cropGeometry({ width: 4000, height: 3000 }, 335, {
      ...INITIAL_CROP,
      zoom: 3,
      x: 60,
      y: -30,
    });
    const b = cropGeometry({ width: 4000, height: 3000 }, 670, {
      ...INITIAL_CROP,
      zoom: 3,
      x: 120,
      y: -60,
    });
    expect(a.rect).toEqual(b.rect);
  });
  it("bounds zoom to avoid blank crops and excessive enlargement", () => {
    expect(
      cropGeometry({ width: 400, height: 300 }, 335, {
        ...INITIAL_CROP,
        zoom: 0.1,
      }).transform.zoom
    ).toBe(1);
    expect(
      cropGeometry({ width: 400, height: 300 }, 335, {
        ...INITIAL_CROP,
        zoom: 99,
      }).transform.zoom
    ).toBe(6);
  });
});

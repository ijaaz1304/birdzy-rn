import {
  cropGeometry,
  cropLimits,
  fullImageBox,
  initialCropBox,
  MIN_CROP_SIDE,
  moveCropCorner,
  moveCropBox,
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
    const size = { width: 400, height: 300 };
    const box = fullImageBox(size, 335, 335 * 1.27, 0);
    expect(
      cropGeometry(size, 335, { ...INITIAL_CROP, zoom: 0.1 }, box).transform
        .zoom
    ).toBe(1);
    expect(
      cropGeometry(size, 335, { ...INITIAL_CROP, zoom: 99 }, box).transform.zoom
    ).toBe(6);
  });
});

describe("resizable crop box", () => {
  const frame = 335;
  const viewport = frame * 1.27;
  it.each([
    [{ width: 3000, height: 4000 }, 0],
    [{ width: 4000, height: 3000 }, 0],
    [{ width: 3000, height: 4000 }, 1],
  ])("starts with the complete photo selected (%o, turn %i)", (size, turns) => {
    const box = fullImageBox(size, frame, viewport, turns);
    const { rect } = cropGeometry(
      size,
      frame,
      { ...INITIAL_CROP, turns },
      box,
      viewport
    );
    expect(rect.x).toBeCloseTo(0);
    expect(rect.y).toBeCloseTo(0);
    expect(rect.width).toBeCloseTo(1);
    expect(rect.height).toBeCloseTo(1);
  });
  it("exports only the region inside a resized box", () => {
    const box = { left: 0, top: 0, right: frame / 2, bottom: frame / 2 };
    const { rect } = cropGeometry(
      { width: 1000, height: 1000 },
      frame,
      INITIAL_CROP,
      box
    );
    expect(rect.x).toBeCloseTo(0.5);
    expect(rect.y).toBeCloseTo(0.5);
    expect(rect.width).toBeCloseTo(0.5);
    expect(rect.height).toBeCloseTo(0.5);
  });
  it("lets a portrait photo be cropped to its visible top and bottom edges", () => {
    const size = { width: 3000, height: 4000 };
    const limits = cropLimits(size, frame, viewport, INITIAL_CROP);
    const start = initialCropBox(frame);
    let box = moveCropCorner(start, "topLeft", 0, -1000, limits);
    box = moveCropCorner(box, "bottomRight", 0, 1000, limits);
    expect(box.top).toBeCloseTo(-viewport / 2);
    expect(box.bottom).toBeCloseTo(viewport / 2);
    const { rect } = cropGeometry(size, frame, INITIAL_CROP, box);
    expect(rect.y).toBeGreaterThanOrEqual(0);
    expect(rect.y + rect.height).toBeLessThanOrEqual(1 + 1e-10);
  });
  it("keeps a minimum box size and never crosses edges", () => {
    const limits = initialCropBox(frame);
    const box = moveCropCorner(
      initialCropBox(frame),
      "topLeft",
      5000,
      5000,
      limits
    );
    expect(box.right - box.left).toBe(MIN_CROP_SIDE);
    expect(box.bottom - box.top).toBe(MIN_CROP_SIDE);
  });
  it("raises zoom so the photo always covers a tall box", () => {
    const box = {
      left: -frame / 2,
      top: -viewport / 2,
      right: frame / 2,
      bottom: viewport / 2,
    };
    const { transform, rect } = cropGeometry(
      { width: 4000, height: 3000 },
      frame,
      INITIAL_CROP,
      box
    );
    expect(transform.zoom).toBeGreaterThan(1);
    expect(rect.y).toBeGreaterThanOrEqual(-1e-10);
    expect(rect.y + rect.height).toBeLessThanOrEqual(1 + 1e-10);
  });
});

it("keeps resize handles within a very thin full-photo selection", () => {
  const limits = { left: -167.5, right: 167.5, top: -10, bottom: 10 };
  const box = moveCropCorner(limits, "topLeft", 20, 20, limits);
  expect(box.top).toBeGreaterThanOrEqual(limits.top);
  expect(box.bottom).toBeLessThanOrEqual(limits.bottom);
  expect(box.bottom - box.top).toBeGreaterThan(0);
});

describe("movable crop frame", () => {
  const start = { left: -50, right: 50, top: -40, bottom: 40 };
  const limits = { left: -150, right: 150, top: -200, bottom: 200 };
  it("moves the selection and exported region while preserving the image transform", () => {
    const moved = moveCropBox(start, 30, -20, limits);
    expect(moved).toEqual({ left: -20, right: 80, top: -60, bottom: 20 });
    const size = { width: 1000, height: 1000 };
    const before = cropGeometry(size, 335, INITIAL_CROP, start);
    const after = cropGeometry(size, 335, INITIAL_CROP, moved);
    expect(after.transform).toEqual(before.transform);
    expect(after.rect.width).toBeCloseTo(before.rect.width);
    expect(after.rect.height).toBeCloseTo(before.rect.height);
    expect(after.rect.x).toBeGreaterThan(before.rect.x);
    expect(after.rect.y).toBeLessThan(before.rect.y);
  });
  it("clamps movement to photo edges without resizing", () => {
    expect(moveCropBox(start, 9999, -9999, limits)).toEqual({
      left: 50,
      right: 150,
      top: -200,
      bottom: -120,
    });
    expect(moveCropBox(limits, 50, 50, limits)).toEqual(limits);
  });
});

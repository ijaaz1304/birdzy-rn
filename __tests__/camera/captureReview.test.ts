import { appendCaptureImage } from "../../src/features/camera/captureReview";
const photo = (id: string) => ({
  uri: id,
  previewUri: id,
  fileName: `${id}.jpg`,
  type: "image/jpeg",
});
it("keeps the first crop when adding a second", () => {
  const first = photo("one"),
    second = photo("two");
  expect(appendCaptureImage([first], second)).toEqual([first, second]);
});
it("replaces only the second photo after a further crop is confirmed", () => {
  const original = [photo("one"), photo("two")],
    third = photo("three");
  expect(appendCaptureImage(original, third)).toEqual([original[0], third]);
  expect(original.map((p) => p.uri)).toEqual(["one", "two"]);
});
it("does not duplicate a repeated pending-crop effect", () => {
  const original = [photo("one")];
  expect(appendCaptureImage(original, original[0])).toBe(original);
});

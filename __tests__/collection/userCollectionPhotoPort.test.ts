import {
  imageUrlsWithUserCaptureFirst,
  isRemoteImageUrl,
  publicUrlForUploadedPath,
  specimenUpdateWithoutImages,
  toPublicStorageDisplayUrl,
  unwrapEmbeddedImageUrl,
  USER_COLLECTION_PHOTO_STORAGE_PATH,
} from "../../src/features/collection/userCollectionPhoto";

const photo =
  "https://storage.googleapis.com/birdzy-app.firebasestorage.app/posts/images/specimen-capture-1.jpg";
/** posts/images is private on storage.googleapis.com (403); rules allow this media URL. */
const readablePhoto =
  "https://firebasestorage.googleapis.com/v0/b/birdzy-app.firebasestorage.app/o/posts%2Fimages%2Fspecimen-capture-1.jpg?alt=media";

it("puts the user photo first and keeps catalogue photos", () => {
  expect(
    imageUrlsWithUserCaptureFirst(photo, [
      "https://cdn.test/catalogue.jpg",
      photo,
    ])
  ).toEqual([photo, "https://cdn.test/catalogue.jpg"]);
});

it("uploads only under the storage path the rules already allow", () => {
  expect(USER_COLLECTION_PHOTO_STORAGE_PATH).toBe("posts/images");
  expect(
    publicUrlForUploadedPath(
      "https://storage.googleapis.com/birdzy-app.firebasestorage.app",
      "posts/images/specimen-capture-1.jpg"
    )
  ).toBe(photo);
});

it("uses the inner photo when the list glues it onto a catalogue path", () => {
  const glued =
    "https://storage.googleapis.com/birdzy-app.firebasestorage.app/scraped/birds/robin/" +
    photo;
  expect(unwrapEmbeddedImageUrl(glued)).toBe(photo);
  expect(toPublicStorageDisplayUrl(glued)).toBe(readablePhoto);
});

it("shows user photos through the readable Firebase media URL", () => {
  const download =
    "https://firebasestorage.googleapis.com/v0/b/birdzy-app.firebasestorage.app/o/posts%2Fimages%2Fspecimen-capture-1.jpg?alt=media&token=abc";
  expect(toPublicStorageDisplayUrl(download)).toBe(readablePhoto);
  expect(toPublicStorageDisplayUrl(photo)).toBe(readablePhoto);
  const scoped =
    "https://storage.googleapis.com/b.app/posts/images/user1/specimen-capture-2.jpg";
  expect(toPublicStorageDisplayUrl(scoped)).toBe(
    "https://firebasestorage.googleapis.com/v0/b/b.app/o/posts%2Fimages%2Fuser1%2Fspecimen-capture-2.jpg?alt=media"
  );
});

it("keeps catalogue images on the public storage URL", () => {
  const catalogue =
    "https://firebasestorage.googleapis.com/v0/b/b.app/o/scraped%2Fbirds%2Frobin.jpg?alt=media&token=t";
  expect(toPublicStorageDisplayUrl(catalogue)).toBe(
    "https://storage.googleapis.com/b.app/scraped/birds/robin.jpg"
  );
  const publicCatalogue = "https://storage.googleapis.com/b.app/scraped/x.jpg";
  expect(toPublicStorageDisplayUrl(publicCatalogue)).toBe(publicCatalogue);
});

it("never sends image fields on specimen update", () => {
  expect(
    specimenUpdateWithoutImages({
      isIdentified: true,
      imageUrls: [photo],
      images: ["catalogue.jpg"],
      userCapturedImages: [photo],
    })
  ).toEqual({ isIdentified: true });
});

it("treats only http(s) as already uploaded", () => {
  expect(isRemoteImageUrl(photo)).toBe(true);
  expect(isRemoteImageUrl("file:///tmp/capture.jpg")).toBe(false);
  expect(isRemoteImageUrl("content://media/1")).toBe(false);
});

describe("userCollectionPhotoStoragePath", () => {
  const {
    userCollectionPhotoStoragePath,
  } = require("../../src/features/collection/userCollectionPhoto");
  it("writes under the user-scoped folder allowed by storage.rules", () => {
    expect(userCollectionPhotoStoragePath("6b06b39c869607db81133be7")).toBe(
      "posts/images/6b06b39c869607db81133be7"
    );
  });
  it("never falls back to the read-only flat posts/images folder", () => {
    expect(userCollectionPhotoStoragePath(undefined)).toBe(
      "posts/images/anonymous"
    );
    expect(userCollectionPhotoStoragePath("  ")).toBe("posts/images/anonymous");
    expect(userCollectionPhotoStoragePath("a/b")).toBe("posts/images/ab");
  });
});

import {
  openDesignedCrop,
  requestCropEditor,
  useCropEditorStore,
} from "../../src/features/camera/cropEditor/cropEditor.store";

afterEach(() => useCropEditorStore.setState({ request: null, closing: false }));

describe("shared crop request lifecycle", () => {
  it("rejects a second caller without replacing the active photo", async () => {
    const pending = requestCropEditor("file:///first.jpg");
    await expect(requestCropEditor("file:///second.jpg")).rejects.toThrow(
      "busy"
    );
    expect(useCropEditorStore.getState().request?.uri).toBe(
      "file:///first.jpg"
    );
    useCropEditorStore.getState().request?.resolve(null);
    await expect(pending).resolves.toBeNull();
  });
  it("blocks requests while the iOS modal is dismissing", async () => {
    useCropEditorStore.setState({ closing: true });
    await expect(requestCropEditor("file:///second.jpg")).rejects.toThrow(
      "busy"
    );
  });
  it("preserves user cancellation for legacy picker callers", async () => {
    const pending = openDesignedCrop({
      path: "/tmp/photo.jpg",
      compressImageMaxWidth: 1280,
      compressImageMaxHeight: 1280,
    });
    const request = useCropEditorStore.getState().request!;
    expect(request.uri).toBe("file:///tmp/photo.jpg");
    expect(request.options.maxSide).toBe(1280);
    request.resolve(null);
    await expect(pending).rejects.toThrow("cancelled");
  });
  it("returns the actual edited file and dimensions without changing them", async () => {
    const pending = requestCropEditor("file:///photo.jpg");
    const result = {
      path: "file:///edited.jpg",
      width: 900,
      height: 900,
      mime: "image/jpeg",
    };
    useCropEditorStore.getState().request?.resolve(result);
    await expect(pending).resolves.toEqual(result);
  });
});

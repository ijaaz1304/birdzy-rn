import { create } from "zustand";

export type EditedCrop = {
  path: string;
  width: number;
  height: number;
  mime: string;
  filename?: string;
};
export type CropEditorOptions = { maxSide?: number; quality?: number };
type Request = {
  uri: string;
  options: CropEditorOptions;
  resolve: (image: EditedCrop | null) => void;
};
export const useCropEditorStore = create<{
  request: Request | null;
  closing: boolean;
}>(() => ({ request: null, closing: false }));

/** Only one camera/gallery operation can own the editor at a time. */
export function requestCropEditor(
  uri: string,
  options: CropEditorOptions = {}
): Promise<EditedCrop | null> {
  if (
    useCropEditorStore.getState().request ||
    useCropEditorStore.getState().closing
  )
    return Promise.reject(new Error("Crop editor is busy"));
  return new Promise((resolve) =>
    useCropEditorStore.setState({ request: { uri, options, resolve } })
  );
}

/** Compatibility adapter for picker callers that distinguish cancel from failures. */
export async function openDesignedCrop(options: {
  path: string;
  compressImageMaxWidth?: number;
  compressImageMaxHeight?: number;
  compressImageQuality?: number;
  [key: string]: unknown;
}) {
  const result = await requestCropEditor(
    options.path.startsWith("/") ? `file://${options.path}` : options.path,
    {
      maxSide: Math.max(
        options.compressImageMaxWidth ?? 1920,
        options.compressImageMaxHeight ?? 1920
      ),
      quality: options.compressImageQuality,
    }
  );
  if (!result) throw new Error("User cancelled crop");
  return result;
}

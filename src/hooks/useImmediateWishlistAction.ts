import { useEffect, useRef } from "react";

type Options = {
  visible: boolean;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
  onError: (error: unknown) => void;
};

/** Bridge legacy confirmation requests to immediate actions without presenting a modal. */
export function useImmediateWishlistAction(options: Options) {
  const current = useRef(options);
  current.current = options;
  const handled = useRef(false);
  useEffect(() => {
    if (!options.visible) {
      handled.current = false;
      return;
    }
    if (handled.current || options.isLoading) return;
    handled.current = true;
    const request = current.current;
    // Invoke before clearing the selection: legacy handlers read the selected item synchronously.
    try {
      void Promise.resolve(request.onConfirm()).catch(request.onError);
    } catch (error) {
      request.onError(error);
    } finally {
      request.onClose();
    }
  }, [options.visible, options.isLoading]);
}

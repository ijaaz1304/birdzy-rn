jest.mock("../src/components/WishlistRemovalDialog", () => ({
  WishlistRemovalDialog: "WishlistDialog",
}));
import React, { StrictMode } from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { RemoveFromWishlistConfirmation } from "../src/components/RemoveFromWishlistConfirmation";
import { RemoveFromWishlistModal } from "../src/molecules/RemoveFromWishlistModal/RemoveFromWishlistModal";
import { wishlistToastMessage } from "../src/utils/wishlistToastMessage";
const mockShowToast = jest.fn();
jest.mock("../src/hooks/useToast", () => ({
  useToast: () => ({ showToast: mockShowToast }),
}));
let tree: ReactTestRenderer;
afterEach(async () => {
  await act(async () => tree?.unmount());
  jest.clearAllMocks();
});
it("removes immediately once, renders no popup, and clears the selection after starting the request", async () => {
  const order: string[] = [];
  const confirm = jest.fn(() => {
    order.push("remove");
  });
  const close = jest.fn(() => {
    order.push("close");
  });
  await act(async () => {
    tree = create(
      <StrictMode>
        <RemoveFromWishlistConfirmation
          confirmationRequired={false}
          visible
          onConfirm={confirm}
          onClose={close}
        />
      </StrictMode>
    );
  });
  expect(tree.toJSON()).toBeNull();
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(close).toHaveBeenCalledTimes(1);
  expect(order).toEqual(["remove", "close"]);
  await act(async () =>
    tree.update(
      <StrictMode>
        <RemoveFromWishlistConfirmation
          confirmationRequired={false}
          visible
          onConfirm={confirm}
          onClose={() => close()}
        />
      </StrictMode>
    )
  );
  expect(confirm).toHaveBeenCalledTimes(1);
});
it("does nothing while hidden and allows the next explicit request", async () => {
  const confirm = jest.fn();
  const close = jest.fn();
  const view = (visible: boolean) => (
    <RemoveFromWishlistConfirmation
      confirmationRequired={false}
      visible={visible}
      onConfirm={confirm}
      onClose={close}
    />
  );
  await act(async () => {
    tree = create(view(false));
  });
  expect(confirm).not.toHaveBeenCalled();
  await act(async () => tree.update(view(true)));
  await act(async () => tree.update(view(false)));
  await act(async () => tree.update(view(true)));
  expect(confirm).toHaveBeenCalledTimes(2);
});
it("keeps an existing in-flight action from being submitted again", async () => {
  const confirm = jest.fn();
  const close = jest.fn();
  await act(async () => {
    tree = create(
      <RemoveFromWishlistConfirmation
        confirmationRequired={false}
        visible
        isLoading
        onConfirm={confirm}
        onClose={close}
      />
    );
  });
  expect(confirm).not.toHaveBeenCalled();
  await act(async () =>
    tree.update(
      <RemoveFromWishlistConfirmation
        confirmationRequired={false}
        visible
        onConfirm={confirm}
        onClose={close}
      />
    )
  );
  expect(confirm).toHaveBeenCalledTimes(1);
});
it.each(["sync", "async"])(
  "reports an unhandled %s failure as a toast without a success message",
  async (mode) => {
    const close = jest.fn();
    const confirm =
      mode === "sync"
        ? () => {
            throw new Error("Removal failed");
          }
        : () => Promise.reject(new Error("Removal failed"));
    await act(async () => {
      tree = create(
        <RemoveFromWishlistConfirmation
          confirmationRequired={false}
          visible
          onConfirm={confirm}
          onClose={close}
        />
      );
    });
    expect(tree.toJSON()).toBeNull();
    expect(mockShowToast).toHaveBeenCalledWith("Removal failed", "error");
    expect(mockShowToast).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
  }
);
it("retains the caller success toast only after the server accepts removal, including legacy aliases", async () => {
  let resolve!: () => void;
  const request = new Promise<void>((done) => {
    resolve = done;
  });
  const confirm = jest.fn(async () => {
    await request;
    mockShowToast(wishlistToastMessage("removed"), "success");
  });
  await act(async () => {
    tree = create(
      <RemoveFromWishlistModal
        visible
        onConfirm={confirm}
        onClose={jest.fn()}
      />
    );
  });
  expect(tree.root.findByType("WishlistDialog" as never)).toBeTruthy();
  expect(confirm).not.toHaveBeenCalled();
  await act(async () => {
    void tree.root.findByType("WishlistDialog" as never).props.onConfirm();
  });
  expect(mockShowToast).not.toHaveBeenCalled();
  await act(async () => {
    resolve();
    await request;
  });
  expect(mockShowToast).toHaveBeenCalledWith(
    wishlistToastMessage("removed"),
    "success"
  );
  expect(mockShowToast).toHaveBeenCalledTimes(1);
});

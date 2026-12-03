import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { RemoveFromWishlistConfirmation } from "../src/components/RemoveFromWishlistConfirmation";
import { WishlistRemovalConfirmationHost } from "../src/components/WishlistRemovalConfirmationHost";
import {
  requestWishlistRemovalConfirmation,
  settleWishlistRemovalConfirmation,
  useWishlistRemovalConfirmationStore,
} from "../src/services/wishlistRemovalConfirmation";
jest.mock("../src/components/WishlistRemovalDialog", () => ({
  WishlistRemovalDialog: "WishlistDialog",
}));
const mockShowToast = jest.fn();
jest.mock("../src/hooks/useToast", () => ({
  useToast: () => ({ showToast: mockShowToast }),
}));
let tree: ReactTestRenderer;
afterEach(async () => {
  await act(async () => tree?.unmount());
  settleWishlistRemovalConfirmation(false);
  jest.clearAllMocks();
});
it("waits for explicit Remove; Cancel leaves the API and star untouched", async () => {
  const remove = jest.fn(),
    close = jest.fn();
  await act(async () => {
    tree = create(
      <RemoveFromWishlistConfirmation
        visible
        onConfirm={remove}
        onClose={close}
      />
    );
  });
  expect(remove).not.toHaveBeenCalled();
  const dialog = tree.root.findByType("WishlistDialog" as never);
  await act(async () => dialog.props.onClose());
  expect(close).toHaveBeenCalledTimes(1);
  expect(remove).not.toHaveBeenCalled();
  expect(mockShowToast).not.toHaveBeenCalled();
});
it("confirms exactly once, blocks dismissal while pending, then closes after Remove", async () => {
  let resolve!: () => void;
  const remove = jest.fn(
    () =>
      new Promise<void>((done) => {
        resolve = done;
      })
  );
  const close = jest.fn();
  await act(async () => {
    tree = create(
      <RemoveFromWishlistConfirmation
        visible
        onConfirm={remove}
        onClose={close}
      />
    );
  });
  const dialog = tree.root.findByType("WishlistDialog" as never);
  let request!: Promise<void>;
  await act(async () => {
    request = dialog.props.onConfirm();
    void dialog.props.onConfirm();
    dialog.props.onClose();
  });
  expect(remove).toHaveBeenCalledTimes(1);
  expect(close).not.toHaveBeenCalled();
  await act(async () => {
    resolve();
    await request;
  });
  expect(close).toHaveBeenCalledTimes(1);
});
it("closes after a failed confirmation and reports the error without a success toast", async () => {
  const remove = jest.fn(async () => {
    throw new Error("Offline");
  });
  const close = jest.fn();
  await act(async () => {
    tree = create(
      <RemoveFromWishlistConfirmation
        visible
        onConfirm={remove}
        onClose={close}
      />
    );
  });
  await act(async () =>
    tree.root.findByType("WishlistDialog" as never).props.onConfirm()
  );
  expect(close).toHaveBeenCalledTimes(1);
  expect(mockShowToast).toHaveBeenCalledWith("Offline", "error");
});
it("Top 5 explicit opt-out removes immediately once and renders no dialog", async () => {
  const remove = jest.fn(),
    close = jest.fn();
  await act(async () => {
    tree = create(
      <RemoveFromWishlistConfirmation
        visible
        confirmationRequired={false}
        onConfirm={remove}
        onClose={close}
      />
    );
  });
  expect(tree.toJSON()).toBeNull();
  expect(remove).toHaveBeenCalledTimes(1);
  expect(close).toHaveBeenCalledTimes(1);
});
it("the shared host defers the mutation until confirmation and safely rejects a second pending prompt", async () => {
  const remove = jest.fn();
  await act(async () => {
    tree = create(<WishlistRemovalConfirmationHost />);
  });
  let request!: Promise<void>;
  await act(async () => {
    request = requestWishlistRemovalConfirmation().then((confirmed) => {
      if (confirmed) remove();
    });
  });
  expect(remove).not.toHaveBeenCalled();
  await expect(requestWishlistRemovalConfirmation()).resolves.toBe(false);
  await act(async () =>
    tree.root.findByType("WishlistDialog" as never).props.onConfirm()
  );
  await request;
  expect(remove).toHaveBeenCalledTimes(1);
  expect(tree.toJSON()).toBeNull();
});
it("the shared host cancels without mutation and cancels a pending request on unmount", async () => {
  await act(async () => {
    tree = create(<WishlistRemovalConfirmationHost />);
  });
  let request!: Promise<boolean>;
  await act(async () => {
    request = requestWishlistRemovalConfirmation();
  });
  await act(async () =>
    tree.root.findByType("WishlistDialog" as never).props.onClose()
  );
  await expect(request).resolves.toBe(false);
  await act(async () => {
    request = requestWishlistRemovalConfirmation();
  });
  await act(async () => tree.unmount());
  await expect(request).resolves.toBe(false);
});

it("a late callback from an old popup cannot cancel a newer request", async () => {
  const first = requestWishlistRemovalConfirmation();
  const old = useWishlistRemovalConfirmationStore.getState().request;
  settleWishlistRemovalConfirmation(true, old);
  await expect(first).resolves.toBe(true);
  const second = requestWishlistRemovalConfirmation();
  settleWishlistRemovalConfirmation(false, old);
  expect(useWishlistRemovalConfirmationStore.getState().request).not.toBeNull();
  settleWishlistRemovalConfirmation(false);
  await expect(second).resolves.toBe(false);
});

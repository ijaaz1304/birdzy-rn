import React from "react";
import { act, create } from "react-test-renderer";
import { useNoMatchSubmission } from "../src/hooks/useNoMatchSubmission";
let submission: ReturnType<typeof useNoMatchSubmission>;
function Probe({
  options,
}: {
  options: Parameters<typeof useNoMatchSubmission>[0];
}) {
  submission = useNoMatchSubmission(options);
  return null;
}
it("acknowledges a slow request immediately and prevents duplicate submissions", async () => {
  let resolve!: (value: boolean) => void;
  const send = jest.fn(
    () =>
      new Promise<boolean>((r) => {
        resolve = r;
      })
  );
  const showToast = jest.fn();
  const onStart = jest.fn();
  let tree: any;
  await act(async () => {
    tree = create(<Probe options={{ send, showToast, onStart }} />);
  });
  let request!: Promise<void>;
  act(() => {
    request = submission.submit(" report ");
  });
  expect(submission.pending).toBe(true);
  expect(onStart).toHaveBeenCalledTimes(1);
  expect(showToast).toHaveBeenCalledWith("Sending your report…", "info");
  expect(showToast).not.toHaveBeenCalledWith(expect.anything(), "success");
  await act(async () => {
    await submission.submit("duplicate");
  });
  expect(send).toHaveBeenCalledTimes(1);
  await act(async () => {
    resolve(true);
    await request;
  });
  expect(submission.submitted).toBe(true);
  expect(showToast).toHaveBeenLastCalledWith(
    "Thanks — we received your report.",
    "success"
  );
  await act(async () => {
    await submission.submit("duplicate");
  });
  expect(send).toHaveBeenCalledTimes(1);
  await act(async () => tree.unmount());
});
it("shows failure without native alerts and allows retry; ignores empty reports", async () => {
  const send = jest
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(true);
  const showToast = jest.fn();
  let tree: any;
  await act(async () => {
    tree = create(<Probe options={{ send, showToast, onStart: jest.fn() }} />);
  });
  await act(async () => {
    await submission.submit("  ");
  });
  expect(send).not.toHaveBeenCalled();
  await act(async () => {
    await submission.submit("report");
  });
  expect(submission.status).toBe("idle");
  expect(showToast).toHaveBeenLastCalledWith(
    "Failed to submit report. Please try again.",
    "error"
  );
  await act(async () => {
    await submission.submit("retry rejected");
  });
  expect(submission.status).toBe("idle");
  await act(async () => {
    await submission.submit("retry accepted");
  });
  expect(submission.status).toBe("sent");
  await act(async () => tree.unmount());
});

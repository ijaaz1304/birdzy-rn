import { useRef, useState } from "react";

type Status = "idle" | "sending" | "sent";
type Options = {
  send: (message: string) => Promise<unknown>;
  onStart: () => void;
  showToast: (message: string, type: "info" | "success" | "error") => void;
  successMessage?: string;
  errorMessage?: string;
};
/** Acknowledge immediately; claim success only after the existing API accepts the report. */
export function useNoMatchSubmission(options: Options) {
  const [status, setStatus] = useState<Status>("idle");
  const state = useRef<Status>("idle");
  const current = useRef(options);
  current.current = options;
  const submit = async (message: string) => {
    if (state.current !== "idle" || !message.trim()) return;
    const request = current.current;
    state.current = "sending";
    setStatus("sending");
    request.onStart();
    request.showToast("Sending your report…", "info");
    try {
      const result = await request.send(message.trim());
      if (result === false) throw new Error("Report was not accepted");
      state.current = "sent";
      setStatus("sent");
      request.showToast(
        request.successMessage ?? "Thanks — we received your report.",
        "success"
      );
    } catch {
      state.current = "idle";
      setStatus("idle");
      request.showToast(
        request.errorMessage ?? "Failed to submit report. Please try again.",
        "error"
      );
    }
  };
  return {
    status,
    pending: status === "sending",
    submitted: status === "sent",
    submit,
  };
}

const mockShowToast = jest.fn();
jest.mock("../../src/hooks/useToast", () => ({
  useToast: () => ({ showToast: mockShowToast }),
}));
import React from "react";
import { act, create } from "react-test-renderer";
import { Alert } from "react-native";
jest.mock("../../src/services/rating/ratingFeedback.service", () => ({
  sendRatingFeedback: jest.fn(async () => true),
  displayNameFromUser: () => "Tester",
}));
jest.mock("../../src/molecules/ReportModal/ReportModal", () => ({
  ReportModal: "ReportForm",
}));

import { NoMatchFeedback } from "../../src/components/NoMatchFeedback";
import { sendRatingFeedback } from "../../src/services/rating/ratingFeedback.service";
it("opens the no-match report form and submits shown candidates only after explicit send", async () => {
  const notice = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  let tree: any;
  await act(async () => {
    tree = create(
      <NoMatchFeedback
        names={["Candidate A", "Candidate B"]}
        colors={{ textPrimary: "#111" }}
      />
    );
  });
  expect(sendRatingFeedback).not.toHaveBeenCalled();
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: "Report no matches" })
      .props.onPress()
  );
  const form = tree.root.findByType("ReportForm");
  expect(form.props.visible).toBe(true);
  await act(async () => form.props.onSubmit("My photo does not match"));
  expect(sendRatingFeedback).toHaveBeenCalledWith(
    expect.objectContaining({
      message: expect.stringContaining("Candidate A, Candidate B"),
    })
  );
  expect(sendRatingFeedback).toHaveBeenCalledWith(
    expect.objectContaining({
      message: expect.stringContaining("My photo does not match"),
    })
  );
  expect(mockShowToast).toHaveBeenCalledWith(
    "Thanks — we received your report.",
    "success"
  );
  expect(notice).not.toHaveBeenCalled();
  await act(async () => tree.unmount());
  notice.mockRestore();
});

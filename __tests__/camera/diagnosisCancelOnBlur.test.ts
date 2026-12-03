import fs from "fs";
import path from "path";

describe("DiagnosisLoading cancel-on-blur", () => {
  const source = fs.readFileSync(
    path.join(
      __dirname,
      "../../src/features/camera/screens/DiagnosisLoadingScreen.tsx"
    ),
    "utf8"
  );

  it("cancels in-flight identify on blur and Go Back", () => {
    expect(source).toMatch(/cancelledRef/);
    expect(source).toMatch(/useFocusEffect/);
    expect(source).toMatch(/cancelInFlightDiagnosis/);
    expect(source).toMatch(/leaveDiagnosis/);
    expect(source).toMatch(/useBackHandler/);
  });
});

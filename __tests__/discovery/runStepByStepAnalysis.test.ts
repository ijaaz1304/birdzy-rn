jest.mock("../../src/services/archetype/archetype.service", () => ({
  archetypeService: {
    stepByStep: jest.fn(),
  },
}));

jest.mock("../../src/features/discovery/stepByStep.store", () => ({
  useStepByStepStore: {
    getState: jest.fn(),
  },
}));

import { archetypeService } from "../../src/services/archetype/archetype.service";
import { useStepByStepStore } from "../../src/features/discovery/stepByStep.store";
import { fetchStepByStepMatches } from "../../src/features/discovery/utils/runStepByStepAnalysis";

describe("fetchStepByStepMatches", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("never invents 0,0 when the wizard location answer is missing", async () => {
    jest.mocked(useStepByStepStore.getState).mockReturnValue({
      answers: {
        location: null,
        seenDate: "2026-12-01",
        sizeIndex: 1,
      },
    } as any);

    await expect(fetchStepByStepMatches()).rejects.toThrow(/location/i);
    expect(archetypeService.stepByStep).not.toHaveBeenCalled();
  });

  it("posts the real wizard coordinates when present", async () => {
    jest.mocked(useStepByStepStore.getState).mockReturnValue({
      answers: {
        location: {
          label: "Kuala Lumpur",
          latitude: 3.7,
          longitude: 101.7,
        },
        seenDate: "2026-12-01",
        sizeIndex: 1,
      },
    } as any);
    jest.mocked(archetypeService.stepByStep).mockResolvedValue({
      data: [],
    } as any);

    await expect(fetchStepByStepMatches()).resolves.toEqual([]);
    expect(archetypeService.stepByStep).toHaveBeenCalledWith(
      expect.objectContaining({
        location: { lat: 3.7, lng: 101.7 },
      }),
      expect.any(Object)
    );
  });
});

import { archetypeService } from "../../../services/archetype/archetype.service";
import type { PossibleMatchListItem } from "../../../utils/mushroomApiMappers";
import { useStepByStepStore } from "../stepByStep.store";
import { wizardSizeApiValue, toWizardSeenDateIso } from "./stepByStepAnswers";
import { mapStepByStepItemToPossibleMatch } from "./mapStepByStepMatches";

/**
 * Runs the step-by-step search after the wizard finishes.
 * Posts the wizard's location, date, and size to POST /core/archetypes/step-by-step.
 * Never invents coordinates when the wizard location answer is missing.
 */
export async function fetchStepByStepMatches(): Promise<
  PossibleMatchListItem[]
> {
  const { answers } = useStepByStepStore.getState();
  const lat = answers.location?.latitude;
  const lng = answers.location?.longitude;
  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng)
  ) {
    throw new Error(
      "Choose a location before searching for nearby birds. Skip leaves location unset."
    );
  }

  const { data } = await archetypeService.stepByStep(
    {
      location: { lat, lng },
      seenDate: toWizardSeenDateIso(answers.seenDate),
      birdSize: wizardSizeApiValue(answers.sizeIndex),
    },
    { pageNo: 1, pageSize: 60 }
  );

  return data.map(mapStepByStepItemToPossibleMatch);
}

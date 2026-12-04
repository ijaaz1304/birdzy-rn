import { useIsFocused } from "@react-navigation/native";
import { useBackHandler } from "../../utils/backHandler";

/** Remove back ownership on blur; mounted Catalogue handlers have lower priority. */
export function useExploreBack(
  goBack: () => void,
  closeSheet: () => void,
  sheetOpen: boolean
) {
  const focused = useIsFocused();
  useBackHandler({
    enabled: focused,
    priority: 100,
    onBackPress: () => {
      if (sheetOpen) closeSheet();
      else goBack();
      return true;
    },
  });
}

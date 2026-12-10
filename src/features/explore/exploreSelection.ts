import type { ExploreArchetypeCard } from "@/features/explore/services/explore.api.types";

/** Cards a selected group should show before further pages stop loading by themselves. */
export const MIN_SELECTED_CARDS = 20;
/** Bounds the extra requests one selection can trigger. */
export const MAX_AUTO_SELECTION_PAGES = 8;

/**
 * Whether the "Birds in This Area" panel should show its spinner instead of
 * cards: from the tap while the cluster is read, and afterwards only while there
 * is still nothing to show or more pages are being fetched for the selection.
 * Cards that are already loaded are shown at once.
 */
export function selectionPanelLoading(state: {
  /** A cluster was tapped and its birds are still being collected. */
  pending: boolean;
  hasSelection: boolean;
  /** The list belongs to the searched place and has not failed. */
  listUsable: boolean;
  matchedCards: number;
  fetching: boolean;
  /** More pages are being fetched so the selection has enough cards. */
  topUpPending: boolean;
}): boolean {
  if (state.pending) return true;
  if (!state.hasSelection || !state.listUsable) return false;
  return state.topUpPending || (state.matchedCards === 0 && state.fetching);
}

/** Map features identify observations; only their BirdLife IDs can match list species. */
export function cardsForMapSelection(
  cards: ExploreArchetypeCard[],
  selectedBirdsLifeIds: ReadonlySet<string> | null
): ExploreArchetypeCard[] {
  return selectedBirdsLifeIds
    ? cards.filter((card) => selectedBirdsLifeIds.has(card.birdsLifeId))
    : cards;
}

/**
 * Tab counts for a group picked on the map. The map shows every season, so the
 * group's size is its Year-round count; Spotted Now is how many of its loaded
 * birds are spotted now.
 *
 * That is exact when every bird of the group has a loaded card (or the whole
 * list is loaded). Otherwise more of the group may still be spotted than has
 * loaded, so the number is only a minimum (`spottedNowExact` is false). With
 * nothing spotted loaded yet there is no number.
 */
export function selectionTabCounts(input: {
  /** Species in the picked group. */
  selectedCount: number;
  /** The group's birds that are loaded in the list. */
  matched: Pick<ExploreArchetypeCard, "isSpottedNow">[];
  /** Every page of the active tab has been loaded. */
  complete: boolean;
}): {
  spottedNowCount: number | null;
  spottedNowExact: boolean;
  yearRoundCount: number;
} {
  const spotted = input.matched.filter((card) => card.isSpottedNow).length;
  const exact = input.complete || input.matched.length >= input.selectedCount;
  return {
    yearRoundCount: input.selectedCount,
    spottedNowCount: exact || spotted > 0 ? spotted : null,
    spottedNowExact: exact,
  };
}

/** Keep reading the active tab until the selected group has some cards. */
export function shouldTopUpSelection(input: {
  selectedCount: number;
  matchedCount: number;
  hasMore: boolean;
  busy: boolean;
  failed: boolean;
  pagesLoaded: number;
}): boolean {
  if (
    input.selectedCount <= 0 ||
    input.busy ||
    input.failed ||
    !input.hasMore ||
    input.pagesLoaded >= MAX_AUTO_SELECTION_PAGES
  )
    return false;
  return (
    input.matchedCount < Math.min(input.selectedCount, MIN_SELECTED_CARDS)
  );
}

/**
 * The map is all seasons and each tab is one list. If the picked group is not
 * in the current tab after its pages are read, move to the other tab once.
 */
export function shouldMoveSelectionToOtherTab(input: {
  selectedCount: number;
  matchedCount: number;
  hasMore: boolean;
  busy: boolean;
  failed: boolean;
  pagesLoaded: number;
  alreadyMoved: boolean;
  otherTabCount: number | null;
}): boolean {
  if (
    input.alreadyMoved ||
    input.selectedCount <= 0 ||
    input.busy ||
    input.failed ||
    input.matchedCount > 0 ||
    input.otherTabCount == null ||
    input.otherTabCount <= 0
  )
    return false;
  return !input.hasMore || input.pagesLoaded >= MAX_AUTO_SELECTION_PAGES;
}

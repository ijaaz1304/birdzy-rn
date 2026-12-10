const mockConfirmRemoval = jest.fn(async () => true);
jest.mock("../../src/services/wishlistRemovalConfirmation", () => ({
  requestWishlistRemovalConfirmation: () => mockConfirmRemoval(),
}));
import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { ExploreResultCard } from "../../src/features/explore/components/ExploreResultList";
const mockToast = jest.fn();
const mockAdd = jest.fn();
const mockRemove = jest.fn();
let mockFavorite = false;
const mockStore = { addFavorite: jest.fn(), removeFavorite: jest.fn() };
jest.mock("../../src/hooks/useToast", () => ({
  useToast: () => ({ showToast: mockToast }),
}));
jest.mock("../../src/hooks/useTheme", () => ({
  useTheme: () => ({ colors: {} }),
}));
jest.mock("../../src/components/shared", () => ({ AppCard: "AppCard" }));
jest.mock("../../src/atoms", () => ({ Text: "Text" }));
jest.mock("../../src/features/explore/components/ExploreEmptyState", () => ({
  ExploreEmptyState: () => null,
}));
jest.mock("../../src/features/catalogue/hooks/useCatalogueCardSound", () => ({
  useCatalogueCardSound: () => ({ playingId: null, toggleSound: jest.fn() }),
}));
jest.mock("../../src/features/catalogue/birds.store", () => ({
  useBirdsStore: Object.assign(
    (selector: any) =>
      selector({
        favorites: mockFavorite ? ["bird"] : [],
        suppressedWishlistIds: [],
      }),
    { getState: () => mockStore }
  ),
}));
jest.mock("../../src/features/auth/auth.store", () => ({
  useAuthStore: Object.assign(
    (selector: any) => selector({ user: { id: "account" }, token: "test" }),
    { getState: () => ({ user: { id: "account" }, token: "test" }) }
  ),
}));
jest.mock("../../src/features/collection/wishlistInvalidation.store", () => ({
  useWishlistInvalidationStore: { getState: () => ({ invalidate: jest.fn() }) },
}));
jest.mock("../../src/services/archetype/archetype.service", () => ({
  archetypeService: {
    addWishlistArchetype: (...args: unknown[]) => mockAdd(...args),
    removeWishlistArchetype: (...args: unknown[]) => mockRemove(...args),
  },
}));
let tree: ReactTestRenderer;
beforeEach(() => {
  jest.clearAllMocks();
  mockConfirmRemoval.mockResolvedValue(true);
  mockFavorite = false;
  mockAdd.mockResolvedValue(undefined);
  mockRemove.mockResolvedValue(undefined);
});
afterEach(async () => {
  await act(async () => tree?.unmount());
});
async function mount() {
  await act(async () => {
    tree = create(
      <ExploreResultCard
        item={
          {
            archetypeId: "bird",
            commonName: "Bird",
            scientificName: "Species",
            imageUrls: [],
            isWishlisted: false,
          } as any
        }
        onPress={jest.fn()}
      />
    );
  });
}
it.each([false, true])(
  "shows the concise toast after updating a star (currently saved=%s)",
  async (current) => {
    mockFavorite = current;
    await mount();
    await act(async () =>
      tree.root.findByType("AppCard" as never).props.onStarPress()
    );
    expect(mockToast).toHaveBeenCalledWith(
      current ? "Bird removed from Wishlist" : "Bird added to Wishlist",
      "success"
    );
    expect(current ? mockRemove : mockAdd).toHaveBeenCalledWith("bird");
  }
);
it("reports an error via toast without claiming success", async () => {
  mockAdd.mockRejectedValue(new Error("Offline"));
  await mount();
  await act(async () =>
    tree.root.findByType("AppCard" as never).props.onStarPress()
  );
  expect(mockToast).toHaveBeenCalledWith(expect.any(String), "error");
  expect(mockStore.addFavorite).not.toHaveBeenCalled();
  expect(mockToast).not.toHaveBeenCalledWith(expect.anything(), "success");
});

it("cancels Explore removal before mutating the star or calling the API", async () => {
  mockFavorite = true;
  mockConfirmRemoval.mockResolvedValue(false);
  await mount();
  await act(async () =>
    tree.root.findByType("AppCard" as never).props.onStarPress()
  );
  expect(mockConfirmRemoval).toHaveBeenCalledTimes(1);
  expect(mockRemove).not.toHaveBeenCalled();
  expect(mockStore.removeFavorite).not.toHaveBeenCalled();
  expect(mockToast).not.toHaveBeenCalled();
});

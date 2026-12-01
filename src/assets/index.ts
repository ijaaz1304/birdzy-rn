/**
 * Assets exports
 * Bird app WebP assets live under src/assets/ (askai, home, popup/sheet, etc.).
 * Prefer .webp requires where a WebP file exists (iOS decodes via SDWebImageWebPCoder).
 */

import { IDENTIFICATION_TIP_LIGHT_IMAGES } from "./identificationTipImages";

// Splash/Background — Images.splashBgLight/Dark, Images.splashDark

// Audited raster backgrounds replace the legacy subscription SVG artwork.
export { default as SubscriptionBackground } from "./home/common_bg.webp";
export { default as SubscriptionBackgroundDark } from "./dark/supplied/Authentication + subscription/PNG/Background 4.png";

// SVG / banner exports (bundled WebP where noted)
export { default as PlantCardsSvg } from "./onboarding/light/background_1.webp";
export { default as SpeciesSvg } from "./home/popup/sheet/light/bird_of_the_day_popup.webp";
export { default as PlantScanSvg } from "./askai/scan.webp";

export { default as AiBannerSvg } from "./home/ask_ai.webp";
export { default as AiBannerFullSvg } from "./home/ask_ai.webp";
export { default as DiscountBannerSvg } from "./home/images/banner/light/discount_banner.webp";
export { default as DiscountBannerDarkSvg } from "./dark/supplied/Authentication + subscription/PNG/Background 4.png";
export { default as BirdOfTheDayBannerSvg } from "./home/popup/sheet/light/bird_of_the_day_popup.webp";
export { default as BirdOfTheDayBannerDarkSvg } from "./home/popup/sheet/dark/bird_of_the_day_sheet.webp";
export { default as BirdOfTheDayBgSvg } from "./home/common_bg.webp";
export { default as Banner1Svg } from "./home/common_bg.webp";
export { default as Banner1DarkSvg } from "./dark/supplied/Authentication + subscription/PNG/Background 4.png";
export { default as Banner2Svg } from "./home/common_bg.webp";
export { default as Banner2DarkSvg } from "./dark/supplied/Authentication + subscription/PNG/Background 4.png";

export {
  IDENTIFICATION_TIP_LIGHT_IMAGES,
  IDENTIFICATION_TIP_LIGHT_IMAGE_LIST,
} from "./identificationTipImages";
export { default as IdentificationScannerOverlay } from "./identification/scanner.svg";
/** Figma Illustration/take photo (8567:1851) — transparent, for dark camera permission screens */
export { default as CameraTakePhotoIllustrationSvg } from "./camera/take_photo_illustration.svg";
export { default as CatalogueVolumeIcon } from "./catalogue/icons/volume_high.svg";
export { default as BirdSizeScaleGraphic } from "./collection/details/bird/size_scale.svg";
export { default as HomeTabIcon } from "./common/bottomTab/home.svg";
export { default as CatalogueTabIcon } from "./common/bottomTab/catalogue.svg";
export { default as FeedTabIcon } from "./common/bottomTab/feed.svg";
export { default as CollectionTabIcon } from "./common/bottomTab/collection.svg";
export { default as ExploreHotspotIcon } from "../features/explore/assets/home-hotspot.svg";
export { default as ExplorePinIcon } from "../features/explore/assets/home-pin.svg";
export { default as SoundLibraryFilterIcon } from "./discovery/icons/filter.svg";
export { default as SoundLibraryPlayIcon } from "./discovery/icons/play.svg";
export { default as SoundLibraryEditIcon } from "./discovery/icons/edit.svg";
/** Figma 9376:274355 Add Custom Location sheet (map-pinpoint-02, clock-02); stroke = `color` prop. */
export { default as LocationPinpointIcon } from "./location/icons/map-pinpoint.svg";
export { default as LocationRecentIcon } from "./location/icons/clock.svg";
export { default as SoundLibraryDeleteIcon } from "./discovery/icons/delete.svg";
export { default as WizardMapPinIcon } from "./discovery/wizard/map_pin.svg";
export { default as WizardCurrentLocationIcon } from "./discovery/wizard/current_location.svg";
export { default as WizardClockIcon } from "./discovery/wizard/clock.svg";
export { default as CreatePlusIcon } from "./common/icons/create_plus.svg";
export { default as UploadIconSvg } from "./common/icons/upload.svg";
export { default as AskAiCameraIconSvg } from "./askai/icons/camera.svg";
export { default as AskAiSendIconSvg } from "./askai/icons/send.svg";
export { default as CancelIconLight } from "./common/icons/cancel.svg";
export { default as CancelIconDark } from "./common/icons/cancel_dark.svg";
/** Figma 9399:158787 "Illustration/ trash" (dark): #009DA7 bin on #072C38 ellipse, 64×64. */
export { default as RemoveWishlistTrashDark } from "./dark/figma/remove_wishlist_trash.svg";
/** Figma 9603:38239 "Illustration/ trash" (dark Delete Account): #16B6B4 bin on #072C38 ellipse, 64×64. */
export { default as DeleteAccountTrashDark } from "./dark/figma/delete_account_trash.svg";

export { default as NotificationFeed } from "./common/icons/notification.svg";
export { default as NotificationFeedDark } from "./common/icons/notification_dark.svg";
export { default as RateMatchSad01Light } from "./collection/details/rateMatch/light/sad_01.svg";
export { default as RateMatchSad01Dark } from "./collection/details/rateMatch/dark/sad_01.svg";
export { default as RateMatchSad02Light } from "./collection/details/rateMatch/light/sad_02.svg";
export { default as RateMatchSad02Dark } from "./collection/details/rateMatch/dark/sad_02.svg";
export { default as RateMatchFlushedLight } from "./collection/details/rateMatch/light/flushed.svg";
export { default as RateMatchFlushedDark } from "./collection/details/rateMatch/dark/flushed.svg";
export { default as RateMatchHappyLight } from "./collection/details/rateMatch/light/happy.svg";
export { default as RateMatchHappyDark } from "./collection/details/rateMatch/dark/happy.svg";
export { default as RateMatchStarFaceLight } from "./collection/details/rateMatch/light/star_face.svg";
export { default as RateMatchStarFaceDark } from "./collection/details/rateMatch/dark/star_face.svg";

/** Bird illustration fallback; legacy archetype IDs remain compatible with quiz data. */
export const QUIZ_BIRD_LOCAL_IMAGES = {
  porcini: require("./askai/figma/hero_mascot_clean.png"),
  reishi: require("./askai/figma/hero_mascot_clean.png"),
  oyster_mushroom: require("./askai/figma/hero_mascot_clean.png"),
  wild_enoki: require("./askai/figma/hero_mascot_clean.png"),
  fly_agaric: require("./askai/figma/hero_mascot_clean.png"),
  lions_mane: require("./askai/figma/hero_mascot_clean.png"),
  morel: require("./askai/figma/hero_mascot_clean.png"),
  winter_chanterelle: require("./askai/figma/hero_mascot_clean.png"),
} as const;

export const Images = {
  soundIdentifyHeroDark: require("./dark/supplied/AI Identifier/PNG/Illus_Identification by Sound.png"),
  soundIdentifyEntryBackgroundDark: require("./dark/supplied/AI Identifier/PNG/popup.png"),
  /** Supplied "Identify by photo.png" with its baked #263844 panel made transparent;
   *  the card draws Figma's rgba(255,255,255,0.1) panel behind it (9375:212475). */
  homeIdentifyByPhotoDark: require("./dark/figma/home_identify_by_photo.png"),
  homeExploreMapDark: require("./dark/figma/home_map.png"),
  homeWizardBannerDark: require("./dark/supplied/Home/PNG/Step by step.png"),
  homeProMedalDark: require("./dark/supplied/Home/PNG/Capa_1.png"),
  homeDiscountBannerDark: require("./dark/supplied/Home/PNG/Full Price Banner.png"),
  onboarding50PercentDark: require("./dark/supplied/Authentication + subscription/PNG/gif box 4.png"),
  onboardingGiftDark: require("./dark/supplied/Authentication + subscription/PNG/Gif.png"),
  onboardingNotificationDark: require("./dark/supplied/Authentication + subscription/PNG/noti.png"),
  askAiHeroMascotDark: require("./dark/supplied/Ask AI/PNG/Illus.png"),
  homeBirdSoundLibraryDark: require("./dark/supplied/Home/PNG/Bird Sound Library.png"),
  homeBirdOfDayCardDark: require("./dark/supplied/Home/PNG/Bird of the day-1.png"),
  emptyFeedDark: require("./dark/supplied/Feed/PNG/no post.png"),
  onboardingSplashDark: require("./dark/supplied/Authentication + subscription/PNG/Onboarding_2.1.png"),
  birdSample: require("./catalogue/icons/empty_catalogue_lights.webp"),
  /** @deprecated Use birdSample */
  plantSample: require("./catalogue/icons/empty_catalogue_lights.webp"),
  /** @deprecated Use birdSample */
  mineralSample: require("./catalogue/icons/empty_catalogue_lights.webp"),
  plantCardsDark: require("./subscription/background/dark/subscription_bg.png"),
  /** @deprecated Use plantCardsDark */
  mineralCardsDark: require("./subscription/background/dark/subscription_bg.png"),
  /** @deprecated Use mineralCardsLight */
  mineralCardsLight: require("./onboarding/light/background_2.webp"),
  speciesDark: require("./home/popup/sheet/dark/bird_of_the_day_sheet.webp"),
  /** @deprecated Use speciesDark */
  mineralsDark: require("./home/popup/sheet/dark/bird_of_the_day_sheet.webp"),
  /** @deprecated Use speciesLight */
  mineralsLight: require("./home/popup/sheet/light/bird_of_the_day_popup.webp"),
  diagnoseAi: require("./askai/scan.webp"),
  authIdentifyIllustration: require("./askai/scan.webp"),
  /** Login / sign-up backgrounds: bird sky in light; supplied night sky in dark. */
  authBgLight: require("./home/common_bg.webp"),
  authBgDark: require("./dark/supplied/Authentication + subscription/PNG/Background 4.png"),
  authScreenBg: require("./home/common_bg.webp"),

  appIcon: require("./branding/splash/splash_bird.png"),

  onboardingBg1: require("./onboarding/light/background_1.webp"),
  onboardingBg2: require("./onboarding/light/background_2.webp"),
  onboardingBg3: require("./onboarding/light/background_3.webp"),
  onboardingBg4: require("./onboarding/light/background_4.webp"),
  onboardingBg5: require("./onboarding/light/background_5.webp"),
  onboardingBg1Dark: require("./dark/supplied/Authentication + subscription/PNG/Onboarding_2.2.png"),
  onboardingBg2Dark: require("./dark/supplied/Authentication + subscription/PNG/Onboarding_2.3.png"),
  onboardingBg3Dark: require("./dark/supplied/Authentication + subscription/PNG/Onboarding_2.4.png"),
  onboardingBg4Dark: require("./dark/supplied/Authentication + subscription/PNG/Onboarding_2.5.png"),
  onboardingBg5Dark: require("./dark/supplied/Authentication + subscription/PNG/Onboarding_2.6.png"),
  /** Auth onboarding slide (light) — Figma 8230:64231 top clouds, 375×293 @3x */
  onboardingAuthTop: require("./onboarding/light/auth_top.png"),
  /** Auth onboarding slide (light) — Figma 8251:5879 bird circle, 335×346 @3x, transparent */
  onboardingAuthBirds: require("./onboarding/light/auth_birds.png"),
  /** Auth onboarding slide (dark) — Figma 9394:88114 "BG - darkmode" top scenery + fade, 375×293 @3x */
  onboardingAuthTopDark: require("./onboarding/dark/auth_top.png"),
  /** Auth onboarding slide (dark) — Figma 9373:171359 bird circle, 335×346 @3x, transparent */
  onboardingAuthBirdsDark: require("./onboarding/dark/auth_birds.png"),
  /** Pre-onboarding / app splash — 1500×3248 */
  onboardingSplash: require("./onboarding/light/splash.webp"),

  subscription: require("./subscription/subscription.png"),
  subscriptionBackgroundDark: require("./dark/supplied/Authentication + subscription/PNG/Background 4.png"),
  subscriptionFailed: require("./catalogue/icons/species/subscription_failed.webp"),
  subscriptionFailedDark: require("./catalogue/icons/species/dark/subscription_failed.png"),
  subscriptionDiscountBox: require("./subscription/discount/subscription_gift_icon.png"),
  giftBox: require("./subscription/discount/subscription_gift_icon.png"),
  subscriptionIconIdentification: require("./subscription/carousel/light/identify.webp"),
  subscriptionIconCollection: require("./subscription/carousel/light/collection.webp"),
  subscriptionIconDetails: require("./subscription/carousel/light/detail.webp"),
  subscriptionIconFeed: require("./subscription/carousel/light/feed.webp"),
  subscriptionIconBirdOfDay: require("./subscription/carousel/light/bird_of_the_day.webp"),
  subscriptionIconAiChat: require("./subscription/carousel/light/ai.webp"),
  subscriptionIconIdentificationDark: require("./subscription/carousel/dark/identify.webp"),
  subscriptionIconCollectionDark: require("./subscription/carousel/dark/collection.webp"),
  subscriptionIconDetailsDark: require("./subscription/carousel/dark/detail.webp"),
  subscriptionIconFeedDark: require("./subscription/carousel/dark/feed.webp"),
  subscriptionIconBirdOfDayDark: require("./subscription/carousel/dark/bird_of_the_day.webp"),
  subscriptionIconAiChatDark: require("./subscription/carousel/dark/ai.webp"),
  /** Subscription carousel: light PNGs and bird-specific dark WebP artwork. */
  subscriptionCarousel0: require("./subscription/carousel_png/subs_0.png"),
  subscriptionCarousel1: require("./subscription/carousel_png/subs_1.png"),
  subscriptionCarousel2: require("./subscription/carousel_png/subs_2.png"),
  subscriptionCarousel3: require("./subscription/carousel_png/subs_3.png"),
  subscriptionCarousel4: require("./subscription/carousel_png/subs_4.png"),
  subscriptionCarousel5: require("./subscription/carousel_png/subs_5.png"),
  subscriptionCarousel6: require("./subscription/carousel_png/subs_6.png"),
  subscriptionCarousel0Dark: require("./subscription/carousel/dark/sub_0.webp"),
  subscriptionCarousel1Dark: require("./subscription/carousel/dark/sub_1.webp"),
  subscriptionCarousel2Dark: require("./subscription/carousel/dark/sub_2.webp"),
  subscriptionCarousel3Dark: require("./subscription/carousel/dark/sub_3.webp"),
  subscriptionCarousel4Dark: require("./subscription/carousel/dark/bird_of_the_day.webp"),
  subscriptionCarousel5Dark: require("./subscription/carousel/dark/ai.webp"),
  subscriptionCarousel6Dark: require("./subscription/carousel/dark/sub_4.webp"),

  subscriptionListIdentification: require("./subscription/list/light/1.webp"),
  subscriptionListCollection: require("./subscription/list/light/2.webp"),
  subscriptionListDetails: require("./subscription/list/light/3.webp"),
  subscriptionListFeed: require("./subscription/list/light/4.webp"),
  subscriptionListBirdOfDay: require("./subscription/list/light/5.webp"),
  subscriptionListAiChat: require("./subscription/list/light/6.webp"),
  subscriptionListIdentificationDark: require("./subscription/list/dark/1.webp"),
  subscriptionListCollectionDark: require("./subscription/list/dark/2.webp"),
  subscriptionListDetailsDark: require("./subscription/list/dark/3.webp"),
  subscriptionListFeedDark: require("./subscription/list/dark/4.webp"),
  subscriptionListBirdOfDayDark: require("./subscription/list/dark/5.webp"),
  subscriptionListAiChatDark: require("./subscription/list/dark/6.webp"),

  modalNotification: require("./common/modal/notification.png"),
  modalTrashLight: require("./common/modal/trash_light.webp"),
  modalTrashDark: require("./common/modal/trash_dark.png"),
  speciesTrash: require("./common/modal/trash_light.webp"),
  discountTimer: require("./catalogue/icons/species/discount_timer.webp"),
  speciesLocation: require("./catalogue/icons/species/location.webp"),
  speciesLocationDark: require("./catalogue/icons/species/dark/location.webp"),
  locationPost: require("./catalogue/icons/species/location_post.webp"),
  /** Figma 9373:165524 (dark "travel-map 1", 335×313 @4x, transparent bg) */
  locationPostDark: require("./catalogue/icons/species/dark/location_post.webp"),
  speciesCapturePopup: require("./catalogue/icons/species/capture_popup.webp"),
  microphonePopup: require("./common/icons/microphone.png"),
  identifyMethodPopup: require("./common/icons/identify_option_icon.png"),
  askAiScan: require("./askai/scan.webp"),
  speciesLocationLock: require("./catalogue/icons/species/location_lock.webp"),
  speciesSetting: require("./catalogue/icons/species/setting.webp"),
  speciesSettingDark: require("./catalogue/icons/species/dark/setting.webp"),
  speciesStayUpdated: require("./catalogue/icons/species/stay_updated.webp"),
  identificationDisclaimer: require("./catalogue/icons/species/identification_disclaimer.png"),
  identificationDisclaimerDark: require("./common/iconfix/disclaimer_dark.png"),

  avatarHome: require("./home/avatar.png"),
  avatarCover: require("./home/avatar_cover.png"),

  socialApple: require("./common/social/apple.webp"),
  socialAppleDark: require("./common/social/apple_dark.png"),
  socialFacebook: require("./common/social/facebook.webp"),
  socialGoogle: require("./common/social/google.webp"),
  socialEmail: require("./catalogue/icons/species/email.png"),

  aiChatCenterImage: require("./askai/figma/hero_mascot_clean.png"),
  aiChatIcon: require("./askai/figma/hero_mascot_clean.png"),
  aiChatSend: require("./askai/send.png"),
  askAiSkyBg: require("./askai/figma/ask_ai_sky_bg.png"),
  askAiHeroMascot: require("./askai/figma/hero_mascot_clean.png"),
  askAiPromptIconParrot: require("./askai/figma/icon_parrot.png"),
  askAiPromptIconWeather: require("./askai/figma/icon_weather.png"),
  askAiPromptIconBrain: require("./askai/figma/icon_brain.png"),
  askAiPromptIconFlamingo: require("./askai/figma/icon_flamingo.png"),

  emptyCatalogue: require("./catalogue/icons/empty_catalogue_lights.webp"),
  noCatalogue: require("./catalogue/icons/species/no_catalogue.png"),
  emptyCatalogueLight: require("./catalogue/icons/empty_catalogue_lights.webp"),
  emptyCatalogueDark: require("./dark/supplied/Catalogue/PNG/Collection.png"),
  emptyCollection: require("./catalogue/icons/species/no_collection.webp"),
  emptyCollectionLight: require("./collection/icons/empty_collection_light.webp"),
  emptyCollectionDark: require("./dark/supplied/Collection/PNG/Collection_empty.png"),
  emptySearch: require("./catalogue/icons/empty_catalogue_lights.webp"),
  emptySearchDark: require("./dark/supplied/Catalogue/PNG/Search.png"),
  emptyResult: require("./common/emptystate/empty_result.png"),
  /** Catalogue — no results after applying filters (folder + magnifying glass) */
  emptyFilter: require("./common/emptystate/empty_search.png"),
  /** Catalogue / search — no results (Figma: magnifying glass + documents) */
  catalogueNoResults: require("./catalogue/icons/species/search.webp"),
  emptyFeed: require("./catalogue/icons/species/no_post.webp"),
  popupFeed: require("./feed/popup_feed.png"),

  feedLight: require("./feed/feed_my_posts.webp"),
  feedDark: require("./dark/supplied/Feed/PNG/Background.png"),
  feedLike: require("./feed/thumbs_up_not_selected.png"),
  feedLikeSelected: require("./feed/thumbs_selected.png"),
  feedLikeDark: require("./feed/thumbs_up_dark.png"),
  feedLikeSelectedDark: require("./feed/thumbs_up_selected_dark.png"),
  feedComment: require("./feed/comment.png"),
  feedCommentDark: require("./feed/comment_dark.png"),
  feedShare: require("./feed/share.png"),
  feedShareDark: require("./feed/share_dark.png"),

  arrowDown: require("./onboarding/auth/light/icons/arrow_down.png"),
  arrowDownLight: require("./onboarding/auth/light/icons/arrow_down.png"),
  arrowDownDark: require("./home/popup/icons/arrow_down_dark.png"),
  birdPersonalityImage: require("./askai/figma/hero_mascot_clean.png"),
  uploadIconDark: require("./common/iconfix/upload_dark.png"),

  /** Wishlist stars — iconfix/home (catalogue, collection, top matches). */
  wishlistStar: require("./common/iconfix/home/star.png"),
  wishlistStarFilled: require("./common/iconfix/home/star_filled.png"),
  starFilled: require("./common/iconfix/home/star_filled.png"),
  starUnfilled: require("./common/iconfix/home/star.png"),
  starFilledLight: require("./common/iconfix/home/star_filled.png"),
  starUnfilledLight: require("./common/iconfix/home/star.png"),
  star: require("./common/iconfix/home/star.png"),
  starRateFilled: require("./catalogue/icons/species/star_rate_filled.webp"),
  starRateUnfilled: require("./catalogue/icons/species/star_rate_unfilled.webp"),

  banner1: require("./home/common_bg.webp"),
  banner1Dark: require("./subscription/background/dark/subscription_bg.png"),

  rateUsPopupIllustration: require("./home/popup/sheet/light/rate_us_popup.webp"),
  rateUsSheetBgLight: require("./home/popup/sheet/light/rate_us.webp"),
  /** Dark Rate Us + Feedback use supplied night-sky artwork. */
  rateUsSheetBgDark: require("./dark/supplied/Popup/PNG/Rate us.png"),
  popUp50Light: require("./home/common_bg.webp"),
  popUp50Dark: require("./dark/supplied/Authentication + subscription/PNG/Background 4.png"),
  popUp70Light: require("./home/popup/sheet/light/subs_offer_bg.webp"),
  popUp70Dark: require("./dark/supplied/Authentication + subscription/PNG/Background 4.png"),

  subscriptionPopup50Light: require("./home/popup/sheet/light/subs_pop_org.webp"),
  subscriptionPopup50Dark: require("./dark/supplied/Authentication + subscription/PNG/Background 4.png"),
  subscriptionPopup70Light: require("./home/popup/sheet/light/subs_offer_bg.webp"),
  subscriptionPopup70Dark: require("./dark/supplied/Authentication + subscription/PNG/Background 4.png"),

  /** Limit-reached upgrade sheet — full-bleed popup artwork (bg + illustration). */
  subscriptionPopupIconCollection: require("./home/popup/sheet/light/collection.webp"),
  subscriptionPopupIconCollectionDark: require("./dark/supplied/Authentication + subscription/PNG/collection.png"),
  subscriptionPopupIconIdentification: require("./home/popup/sheet/light/identify_popup_bg.webp"),
  subscriptionPopupIconIdentificationDark: require("./dark/supplied/Authentication + subscription/PNG/identify.png"),
  subscriptionPopupIconDetails: require("./home/popup/sheet/light/detail.webp"),
  subscriptionPopupIconDetailsDark: require("./dark/supplied/Authentication + subscription/PNG/detail.png"),
  subscriptionPopupIconFeed: require("./home/popup/sheet/light/feed_popup_bg.png"),
  subscriptionPopupIconFeedDark: require("./dark/supplied/Authentication + subscription/PNG/unlimited posts.png"),
  /** Sound library storage limit — full-bleed upgrade sheet. */
  subscriptionPopupIconSoundGallery: require("./home/popup/sheet/light/sound_popup_bg.webp"),
  subscriptionPopupIconSoundGalleryDark: require("./dark/supplied/Bird Sound Library & Recordings/PNG/unlimited storage.png"),
  /** Daily sound ID limit — full-bleed upgrade sheet (not the 550px icon crop). */
  subscriptionPopupIconSoundIdentification: require("./home/popup/sheet/light/sound_popup_bg.webp"),
  subscriptionPopupIconSoundIdentificationDark: require("./dark/supplied/Authentication + subscription/PNG/bird sounds.png"),
  /** Bird of the Day refresh limit — full-bleed sheet (not the 1340px header banner). */
  subscriptionPopupIconBirdOfDay: require("./home/common_bg.webp"),
  subscriptionPopupIconBirdOfDayDark: require("./home/popup/sheet/dark/bird_of_the_day_sheet.webp"),
  /** AI chat limit — full-bleed sheet (not the 375px carousel icon). */
  subscriptionPopupIconAiChat: require("./askai/ask_ai_bg.webp"),
  subscriptionPopupIconAiChatDark: require("./dark/supplied/Authentication + subscription/PNG/Meet the Paywall - Limitation in Asking AI.png"),

  bannerLight: require("./home/images/banner/light/discount_banner.webp"),
  bannerDark: require("./subscription/background/dark/subscription_bg.png"),
  discountCountdownStickyBgDark: require("./home/images/banner/dark/discount_countdown_sticky_bg.png"),
  birdOfDayGift: require("./home/popup/sheet/light/bird_of_the_day_popup.webp"),
  birdOfDayGiftDark: require("./home/popup/sheet/dark/bird_of_the_day_sheet.webp"),
  homeGiftBox: require("./subscription/discount/subscription_gift_icon.png"),
  homeDiscountStickyNest: require("./home/discount_sticky_banner_nest.png"),
  homeDiscountBannerBird: require("./home/discount_banner_bird.png"),
  /** Figma 8975:41033 — full light banner (gradient + bird), 335×160 */
  homeDiscountBannerLight: require("./home/images/banner/light/discount_banner_figma.png"),

  trashLight: require("./common/modal/trash_light.webp"),
  trashDark: require("./common/modal/trash_dark.png"),
  detailPinned: require("./collection/details/pinned.png"),
  detailOverview: require("./collection/details/overview.png"),
  detailLeftArrow: require("./collection/details/left_arrow.png"),
  detailLeftArrowLight: require("./collection/details/left_arrow_light.png"),
  locationEdit: require("./collection/details/location_edit.png"),
  tabBatch: require("./collection/details/overview.png"),
  card_image_placeholder: require("./collection/details/card_image_placeholder.webp"),

  goPro: require("./home/go_pro_home.png"),
  goProDark: require("./home/dark/go_pro.png"),
  youArePro: require("./home/you_are_pro.png"),
  fullSubsBanner: require("./home/images/banner/light/full_subs_banner.png"),
  /** Inline recording-limit banner only (details, audio gallery list header, etc.) — not upgrade bottom sheets. */
  recordingLimitReachedBanner: require("./home/popup/recording_limit_reached_banner.png"),
  splashBird: require("./branding/splash/splash_bird.png"),
  noSound: require("./catalogue/icons/no_sound.png"),
  soundLibraryEmptyBird: require("./discovery/sound_library_empty_bird.png"),
  /** Shared full-screen background — subs, feed, post-auth onboarding, Ask AI, Find Your Bird */
  commonBg: require("./home/common_bg.webp"),
  commonBgDark: require("./dark/supplied/Authentication + subscription/PNG/Background 4.png"),

  navGoBack: require("./common/navigation/go_back.png"),
  navCancel: require("./common/navigation/cancel.png"),

  splashBgLight: require("./home/common_bg.webp"),
  splashBgDark: require("./dark/supplied/Authentication + subscription/PNG/Onboarding_2.1.png"),
  splashDark: require("./dark/supplied/Authentication + subscription/PNG/Onboarding_2.1.png"),

  analysisBg: require("./askai/ask_ai_bg.webp"),
  newOnboardBgLight: require("./onboarding/post_auth/light/background.webp"),
  newOnboardBgDark: require("./dark/supplied/Authentication + subscription/PNG/Background 4.png"),
  onboardingNotification: require("./onboarding/post_auth/light/notification.webp"),
  onboardingGift: require("./onboarding/post_auth/light/gift.webp"),
  onboarding50Percent: require("./subscription/discount/subscription_gift_icon.png"),
  analyseAi: require("./askai/ask_ai_bg.webp"),
  analyseAiDark: require("./dark/supplied/Ask AI/PNG/Background.png"),
  whichBirdAreYouBg: require("./home/common_bg.webp"),
  findYourBirdBg: require("./home/common_bg.webp"),
  identifyBg: require("./identification/light/identification_bg.webp"),
  identifyBgDark: require("./identification/dark/identification_bg.webp"),
  whichBirdResultBg: require("./home/common_bg.webp"),
  whichBirdResultBgDark: require("./subscription/background/dark/subscription_bg.png"),
  findYourBirdBgDark: require("./subscription/background/dark/subscription_bg.png"),
  collectionBgLight: require("./home/popup/sheet/light/collection.webp"),
  collectionBgDark: require("./home/popup/sheet/dark/collection.webp"),
  collectionAltBgLight: require("./home/popup/sheet/light/collection_1.webp"),
  collectionAltBgDark: require("./home/popup/sheet/dark/collection.webp"),

  cameraIcon: require("./askai/scan.webp"),
  askAiCaptureBird: require("./askai/capture_bird.png"),
  findYourBirdCamera: require("./askai/find_bird_camera.png"),
  askAiUploadBird: require("./askai/upload_bird.png"),

  bottomTabHome: require("./common/bottomTab/home.png"),
  bottomTabCatalogue: require("./common/bottomTab/catalogue.png"),
  bottomTabIdentify: require("./common/bottomTab/identification.png"),
  bottomTabIdentifyDark: require("./identification/dark/identification_bg.webp"),
  bottomTabCollection: require("./common/bottomTab/collections_bookmark.png"),
  bottomTabFeed: require("./common/bottomTab/feed.png"),

  authError1: IDENTIFICATION_TIP_LIGHT_IMAGES.tooDark,
  authError2: IDENTIFICATION_TIP_LIGHT_IMAGES.tooBright,
  authError3: IDENTIFICATION_TIP_LIGHT_IMAGES.blurry,
  authError4: IDENTIFICATION_TIP_LIGHT_IMAGES.tooFar,

  identificationTipTooDark: IDENTIFICATION_TIP_LIGHT_IMAGES.tooDark,
  identificationTipTooBright: IDENTIFICATION_TIP_LIGHT_IMAGES.tooBright,
  identificationTipBlurry: IDENTIFICATION_TIP_LIGHT_IMAGES.blurry,
  identificationTipTooFar: IDENTIFICATION_TIP_LIGHT_IMAGES.tooFar,
  identificationTipBirdTooSmall: IDENTIFICATION_TIP_LIGHT_IMAGES.birdTooSmall,
  identificationTipBirdMedium: IDENTIFICATION_TIP_LIGHT_IMAGES.birdMedium,
  identificationTipBirdGoodSize: IDENTIFICATION_TIP_LIGHT_IMAGES.birdGoodSize,
  identificationTipBirdTooClose: IDENTIFICATION_TIP_LIGHT_IMAGES.birdTooClose,
  identificationPopupIcon: require("./identification/light/identification_popup_icon.webp"),
  /** Alert icon for camera identification tips — light art in all themes */
  identificationAlertIcon: IDENTIFICATION_TIP_LIGHT_IMAGES.alertIcon,

  closeSheet: require("./common/iconfix/close_sheet.png"),
  closeSheetDark: require("./common/iconfix/close_sheet_dark.png"),
  closePopup: require("./common/iconfix/close_popup.png"),
  closePopupDark: require("./common/iconfix/close_popup_dark.png"),
  aiScanError: require("./identification/light/scan_error.webp"),
  searchHome: require("./common/iconfix/search_home.png"),
  searchHomeDark: require("./common/iconfix/search_home_dark.png"),
  informationCircle: require("./common/iconfix/information_circle.png"),
  rateUsSent: require("./common/iconfix/rate_us_sent.png"),
  addCollectionLight: require("./common/iconfix/add_collection_light.png"),
  addCollectionDark: require("./common/iconfix/add_collection_dark.png"),
  iconfixInfo: require("./common/iconfix/info.png"),
  iconfixUpload: require("./common/iconfix/upload.png"),
  iconfixUploadDark: require("./common/iconfix/upload_dark.png"),
  iconfixCameraRepeat: require("./identification/camera/light/repeat.webp"),
  iconfixFlash: require("./identification/camera/light/flash.png"),
  iconfixFlashOff: require("./common/iconfix/flash_off.png"),
  iconfixCamera: require("./common/iconfix/camera.webp"),
  iconfixCameraDark: require("./common/iconfix/camera_dark.webp"),
  alertCameraIcon: require("./common/iconfix/alert_camera.webp"),
  iconEdit: require("./common/iconfix/edit.webp"),
  iconSave: require("./common/iconfix/save.webp"),
  iconMove: require("./common/iconfix/move.webp"),
  soundPlay: require("./common/iconfix/sound/play.webp"),
  soundSpectrogram: require("./camera/sound/spectrogram.png"),
  soundListeningSpinner: require("./camera/sound/listening_spinner.png"),
  soundIdentifyHero: require("./camera/sound/identify_by_sound_hero.png"),
  soundIdentifyPause: require("./camera/sound/pause_white.png"),
  /** Figma 8567:1851 — manage camera access illustration */
  cameraTakePhotoIllustration: require("./camera/take_photo_illustration.png"),
  soundPause: require("./common/icons/pause_sound.png"),
  soundRecord: require("./common/iconfix/sound/record.webp"),
  soundRecordStop: require("./common/iconfix/sound/record_stop.webp"),
  soundVolumeHigh: require("./common/iconfix/sound/volume_high.webp"),
  soundRecordCta: require("./collection/details/sound/record_cta.webp"),
  soundDetailsIcon: require("./collection/details/sound/sound_details.webp"),
  plusIcon: require("./common/iconfix/plus_icon.png"),
  uploadFeed: require("./common/iconfix/upload_feed.png"),
  uploadFeedDark: require("./common/iconfix/upload_feed_dark.png"),
  /** Permission sheets — full-bleed art (same approach as upgrade/limit-reached). */
  popupNotificationPermissionBg: require("./home/popup/sheet/light/notification_permission_bg.webp"),
  popupNotificationPermissionBgDark: require("./dark/supplied/Popup/PNG/Notification.png"),
  popupLocationPermissionBg: require("./home/popup/sheet/light/location_permission_bg.webp"),
  popupLocationPermissionBgDark: require("./dark/supplied/Popup/PNG/Location.png"),
  popupCongratulationsBg: require("./home/popup/sheet/light/congratulations_bg.webp"),
  popupCongratulationsBgDark: require("./dark/supplied/Popup/PNG/Congratulations_bottomsheet_2.png"),
  popupStoragePermissionBg: require("./home/popup/sheet/light/storage_permission_bg.webp"),
  popupStoragePermissionBgDark: require("./home/popup/sheet/dark/storage_permission_bg.webp"),
  birdEdibleBadge: require("./collection/details/bird/edible.webp"),
  birdToxicBadge: require("./collection/details/bird/toxic.webp"),
  birdPsychoactiveBadge: require("./collection/details/bird/psychoactive.webp"),
  birdGoPro: require("./collection/details/bird/go_pro.webp"),
  birdSubsToPremium: require("./collection/details/bird/subs_to_premium.webp"),
  birdBlurredLocation: require("./collection/details/bird/blurred_location.webp"),
  birdOfDayPopup: require("./home/popup/sheet/light/bird_of_the_day_popup.webp"),
  birdOfDayPopupDark: require("./home/popup/sheet/dark/bird_of_the_day_sheet.webp"),
  birdOfDayPopupBg: require("./home/common_bg.webp"),
  birdOfDayPopupBgDark: require("./home/popup/sheet/dark/bird_of_the_day_sheet.webp"),
  homeGlowingStar: require("./home/glowing_star.webp"),
  homeOuterCard: require("./home/outer_card.webp"),
  homeFindSpecies: require("./home/wizard_banner.png"),
  homeFindSpeciesDark: require("./dark/supplied/Home/PNG/Step by step.png"),
  homeAskAiCard: require("./home/ask_ai.webp"),
  homeAskAiCardDark: require("./dark/supplied/Home/PNG/Ask AI.png"),
  homeBirdOfDay: require("./home/popup/sheet/light/bird_of_the_day_popup.webp"),
  homeBirdOfDayDark: require("./dark/supplied/Home/PNG/Bird of the day-1.png"),
  homeIdentifyBanner: require("./home/common_bg.webp"),
  homeIdentifyBannerDark: require("./subscription/background/dark/subscription_bg.png"),
  homeIdentifyBySound: require("./home/identify_by_sound_inner.png"),
  homeIdentifyByPhoto: require("./home/identify_by_photo_inner.png"),
  homeWizardBanner: require("./home/wizard_banner.png"),
  wizardFindYourBird: require("./discovery/wizard/find_your_bird.png"),
  /** Dark Step-by-step intro bird (Figma 9380:170609): transparent bg, #072C38 shadow. */
  wizardFindYourBirdDark: require("./dark/figma/wizard_find_your_bird.png"),
  homeExploreNearYouMap: require("../features/explore/assets/home-map.png"),
  homeExploreNearYouBanner: require("./home/explore_near_you_banner.png"),
  homeBirdOfDayCard: require("./home/bird_of_the_day_home.webp"),
  homeAskAiCardIcon: require("./home/ask_ai_home.webp"),
  homeBirdSoundLibrary: require("./home/bird_sound_home.webp"),
  /** Bird Corner cards: icon + corner decoration cut from the card art so cards can grow with text */
  homeCornerBotdIcon: require("./home/home_corner_botd_icon.webp"),
  homeCornerBotdDeco: require("./home/home_corner_botd_deco.webp"),
  homeCornerAskAiIcon: require("./home/home_corner_askai_icon.webp"),
  homeCornerAskAiDeco: require("./home/home_corner_askai_deco.webp"),
  homeCornerLibraryIcon: require("./home/home_corner_library_icon.webp"),
  homeCornerLibraryDeco: require("./home/home_corner_library_deco.webp"),
  iconGlobalSearch: require("./catalogue/icons/species/global_search.webp"),
  passwordEye: require("./catalogue/icons/species/eye.webp"),
  passwordEyeOff: require("./catalogue/icons/species/eye_off.webp"),
  filterIcon: require("./catalogue/icons/species/filter.png"),
};

/** Standard render size for back-navigation arrows (wrapper + hit target). */
export const NAV_BACK_ICON_SIZE = 20;
/** Auth flows — Figma back arrow (160px asset). */
export const AUTH_NAV_BACK_ICON_SIZE = 22;
/** Auth password fields — Figma visibility toggle (96px asset). */
export const PASSWORD_VISIBILITY_ICON_SIZE = 24;

export { default as DetailsMoreAddStarLight } from "./common/iconfix/details_more/light/add_star.svg";
export { default as DetailsMoreAddStarDark } from "./common/iconfix/details_more/dark/add_star.svg";
export { default as DetailsMoreRemoveStarLight } from "./common/iconfix/details_more/light/remove_star.svg";
export { default as DetailsMoreRemoveStarDark } from "./common/iconfix/details_more/dark/remove_star.svg";
export { default as DetailsMoreShareLight } from "./common/iconfix/details_more/light/share.svg";
export { default as DetailsMoreShareDark } from "./common/iconfix/details_more/dark/share.svg";
export { default as DetailsMoreEditLight } from "./common/iconfix/details_more/light/edit.svg";
export { default as DetailsMoreEditDark } from "./common/iconfix/details_more/dark/edit.svg";
export { default as DetailsMoreReportLight } from "./common/iconfix/details_more/light/report.svg";
export { default as DetailsMoreReportDark } from "./common/iconfix/details_more/dark/report.svg";
export { default as DetailsMoreRemoveLight } from "./common/iconfix/details_more/light/remove.svg";
export { default as DetailsMoreRemoveDark } from "./common/iconfix/details_more/dark/remove.svg";
export { default as DualLineSvg } from "./common/iconfix/dual_line.svg";

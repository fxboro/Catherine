export type Locale = "en" | "de" | "fr";

export type ActivityRegionId =
  | "sounion-riviera"
  | "historic-athens"
  | "saronic-islands"
  | "gastronomy-wine";

export type ActivityId =
  | "poseidon-sunset"
  | "vouliagmeni-lake"
  | "riviera-coastal-drive"
  | "acropolis-dawn"
  | "plaka-anafiotika"
  | "benaki-museum"
  | "hydra-escape"
  | "aegina-pistachio"
  | "spetses-pine-harbor"
  | "mesogaia-wineries"
  | "athens-food-walk"
  | "varvakios-olive-tasting";

export type TransferZoneId = "airport" | "central_athens" | "riviera_coast";

export interface ActivityTranslation {
  title: string;
  subtitle: string;
  description: string;
  insiderTip: string;
  durationLabel: string;
  distanceLabel: string;
}

export interface TimelineStageTranslation {
  time: string;
  title: string;
  subtitle: string;
  description: string;
  etiquetteNote: string;
}

export interface Dictionary {
  meta: {
    title: string;
    description: string;
    safeModeTitle: string;
  };
  discretion: {
    badge: string;
    message: string;
    safeModeButton: string;
    dismissLabel: string;
  };
  safeMode: {
    exitButton: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    intro: string;
    highlightsTitle: string;
    highlights: Array<{
      region: string;
      title: string;
      detail: string;
      tip: string;
    }>;
    weatherTitle: string;
    weatherSummary: string;
    transportTitle: string;
    transportSummary: string;
    footerNote: string;
  };
  nav: {
    brandTitle: string;
    brandSubtitle: string;
    event: string;
    venue: string;
    explore: string;
    itinerary: string;
    accommodations: string;
    rsvp: string;
    safeModeToggle: string;
    menuOpen: string;
    menuClose: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    celebrantTag: string;
    datePlace: string;
    secretTimingNote: string;
    countdownLabel: string;
    countdownUnits: {
      days: string;
      hours: string;
      minutes: string;
      seconds: string;
    };
    ctaRsvp: string;
    ctaLogistics: string;
    ctaConcierge: string;
    scrollPrompt: string;
  };
  welcomeLetter: {
    eyebrow: string;
    heading: string;
    salutation: string;
    paragraphs: string[];
    signature: string;
    signatureRole: string;
    confidentialSeal: string;
  };
  timeline: {
    eyebrow: string;
    heading: string;
    subheading: string;
    arrivalEmphasis: string;
    stages: TimelineStageTranslation[];
  };
  rsvpModal: {
    eyebrow: string;
    title: string;
    subtitle: string;
    closeLabel: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    attendanceLabel: string;
    attendingYes: string;
    attendingNo: string;
    partySizeLabel: string;
    dietaryLabel: string;
    dietaryPlaceholder: string;
    dietaryChips: string[];
    shuttleLabel: string;
    shuttleOptions: {
      none: string;
      syntagma: string;
      riviera: string;
    };
    shuttleSeatsLabel: string;
    tributeSectionTitle: string;
    tributeSectionHint: string;
    memoryLabel: string;
    memoryPlaceholder: string;
    uploadLabel: string;
    uploadHint: string;
    uploadButton: string;
    uploadSelected: string;
    uploadRemove: string;
    submitButton: string;
    submittingButton: string;
    validationRequired: string;
    validationEmail: string;
    successTitle: string;
    successMessage: string;
    successReferenceLabel: string;
    successClose: string;
    errorMessage: string;
  };
  venue: {
    eyebrow: string;
    heading: string;
    subheading: string;
    estateName: string;
    estateAddress: string;
    coordinatesLabel: string;
    openGoogleMaps: string;
    openAppleMaps: string;
    mapViewSchematic: string;
    mapViewLive: string;
    mapPinOrion: string;
    mapPinAirport: string;
    mapPinRiviera: string;
    mapPinSyntagma: string;
    mapPinSounion: string;
    calculatorTitle: string;
    calculatorSubtitle: string;
    zones: Record<
      TransferZoneId,
      {
        label: string;
        originName: string;
        driveTime: string;
        distance: string;
        taxiEstimate: string;
        shuttleNote: string;
        routeHint: string;
      }
    >;
    parkingTitle: string;
    parkingBadge: string;
    parkingDescription: string;
    weatherTitle: string;
    weatherSeason: string;
    weatherDayTemp: string;
    weatherNightTemp: string;
    weatherSunset: string;
    weatherSummary: string;
    dressCodeTitle: string;
    dressCodeSubtitle: string;
    dressCodeTips: string[];
  };
  explore: {
    eyebrow: string;
    heading: string;
    subheading: string;
    advisoryBadge: string;
    advisoryTitle: string;
    advisoryBody: string;
    allRegions: string;
    regions: Record<ActivityRegionId, string>;
    insiderTipLabel: string;
    addToItinerary: string;
    addedToItinerary: string;
    activities: Record<ActivityId, ActivityTranslation>;
  };
  itinerary: {
    eyebrow: string;
    heading: string;
    subheading: string;
    arrivalDateLabel: string;
    departureDateLabel: string;
    paceLabel: string;
    paces: {
      relaxed: string;
      balanced: string;
      immersive: string;
    };
    interestsLabel: string;
    interests: Record<ActivityRegionId, string>;
    autoCurateButton: string;
    clearButton: string;
    printButton: string;
    exportIcsButton: string;
    lockedDayBadge: string;
    lockedEventTitle: string;
    lockedEventSubtitle: string;
    lockedEventTiming: string;
    independenceDayBadge: string;
    emptyDayHint: string;
    addActivityPlaceholder: string;
    removeActivityLabel: string;
    selectedCountLabel: string;
  };
  accommodations: {
    eyebrow: string;
    heading: string;
    subheading: string;
    zoneRivieraTitle: string;
    zoneRivieraDesc: string;
    zoneCentralTitle: string;
    zoneCentralDesc: string;
    driveTimePrefix: string;
    ratehawkBadge: string;
    retailPrefix: string;
    conciergeButton: string;
    conciergeBannerTitle: string;
    conciergeBannerBody: string;
    conciergeBannerCta: string;
  };
  concierge: {
    fabLabel: string;
    fabSubLabel: string;
    drawerTitle: string;
    drawerSubtitle: string;
    statusBadge: string;
    closeLabel: string;
    resetLabel: string;
    welcomeMessage: string;
    quickPrompts: Array<{
      label: string;
      prompt: string;
    }>;
    inputPlaceholder: string;
    sendLabel: string;
    scanningRatehawk: string;
    comparingBooking: string;
    ratehawkRateLabel: string;
    bookingComLabel: string;
    saveBadgePrefix: string;
    perNightOrTotal: string;
    distanceLabel: string;
    cancellationLabel: string;
    selectOptionButton: string;
    selectedOptionButton: string;
    openPortalLink: string;
    mockModeNotice: string;
    passengerFormTitle: string;
    passengerFormSubtitle: string;
    legalNameLabel: string;
    legalNamePlaceholder: string;
    guestEmailLabel: string;
    guestEmailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    specialNotesLabel: string;
    specialNotesPlaceholder: string;
    reviewSummaryButton: string;
    summaryCardTitle: string;
    summaryCardSubtitle: string;
    summaryGuestLabel: string;
    summaryDatesLabel: string;
    summaryPartyLabel: string;
    summaryRatehawkLabel: string;
    summarySavingsLabel: string;
    confirmHandoffButton: string;
    submittingHandoffButton: string;
    editDetailsButton: string;
    handoffSuccessTitle: string;
    handoffSuccessBody: string;
    handoffReferenceLabel: string;
    handoffModeNote: string;
    loggingCallback: string;
    callbackSuccessTitle: string;
    callbackSuccessBody: string;
    callbackPhoneLabel: string;
    callbackRefLabel: string;
  };
  footer: {
    title: string;
    subtitle: string;
    venueLine: string;
    hostsLine: string;
    discretionReminder: string;
    copyright: string;
  };
}

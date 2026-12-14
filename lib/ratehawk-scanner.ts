import fs from "node:fs";
import path from "node:path";

export type TripComponent = "hotel" | "flight" | "flight_hotel";
export type PreferredZone = "central_athens" | "athens_riviera" | "either";

export interface RateHawkSearchParams {
  tripComponent: TripComponent;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  adults: number;
  childrenAges?: number[];
  rooms: number;
  departureAirport?: string;
  budgetRange?: string;
  preferredZone: PreferredZone;
  preferredHotelName?: string;
}

export interface RateHawkOption {
  id: string;
  kind: "hotel" | "flight" | "package";
  title: string;
  subtitle: string;
  starRating?: number;
  zone: PreferredZone;
  distanceToOrion: string;
  roomOrFareType: string;
  boardBasis: string;
  cancellationDeadline: string;
  ratehawkNetEur: number;
  nights: number;
  portalDeepLink: string;
  highlights: string[];
  flightSummary?: string;
}

export interface RateHawkScanResult {
  mode: "live_playwright" | "mock_dev";
  scannedAt: string;
  searchSummary: {
    tripComponent: TripComponent;
    checkIn: string;
    checkOut: string;
    nights: number;
    adults: number;
    childrenAges: number[];
    rooms: number;
    departureAirport?: string;
    preferredZone: PreferredZone;
  };
  options: RateHawkOption[];
  notice?: string;
}

function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00Z`).getTime();
  const end = new Date(`${checkOut}T00:00:00Z`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 3;
  return Math.max(1, Math.min(14, Math.round((end - start) / 86_400_000)));
}

function buildRateHawkDeepLink(
  kind: "hotel" | "flight" | "package",
  slug: string,
  params: RateHawkSearchParams
): string {
  const guests = `${params.adults}${
    params.childrenAges && params.childrenAges.length > 0
      ? `-${params.childrenAges.join(".")}`
      : ""
  }`;
  if (kind === "flight") {
    const orig = (params.departureAirport || "LHR").slice(0, 3).toUpperCase();
    return `https://www.ratehawk.com/flights/search?from=${orig}&to=ATH&depart=${params.checkIn}&return=${params.checkOut}&adults=${params.adults}`;
  }
  return `https://www.ratehawk.com/hotel/gr/athens/${slug}/?dates=${params.checkIn}-${params.checkOut}&guests=${guests}&rooms=${params.rooms}`;
}

function parseMaxBudgetEur(budgetRange?: string): number | null {
  if (!budgetRange) return null;
  const nums = budgetRange.match(/\d{2,5}/g)?.map(Number) ?? [];
  if (nums.length === 0) return null;
  return Math.max(...nums);
}

function buildMockOptions(
  params: RateHawkSearchParams,
  nights: number
): RateHawkOption[] {
  const rooms = Math.max(1, params.rooms || 1);
  const adults = Math.max(1, params.adults || 2);
  const origin = (params.departureAirport || "LHR / FRA / CDG").toUpperCase();
  const maxBudget = parseMaxBudgetEur(params.budgetRange);

  const rivieraHotels: RateHawkOption[] = [
    {
      id: "rh-cape-sounio",
      kind: "hotel",
      title: "Cape Sounio, A Grecotel Resort to Live",
      subtitle: "Sounio Coastline • Closest Luxury Sanctuary to Orion Estate",
      starRating: 5,
      zone: "athens_riviera",
      distanceToOrion: "20 min drive (18 km) to Orion Estate",
      roomOrFareType: "Pine-Hill Bungalow Garden View",
      boardBasis: "Mediterranean Breakfast Included",
      cancellationDeadline: "Free cancellation until Mar 21, 2027 (18:00 EET)",
      ratehawkNetEur: Math.round(238 * nights * rooms),
      nights,
      portalDeepLink: buildRateHawkDeepLink("hotel", "cape_sounio_grecotel", params),
      highlights: [
        "Views toward the Temple of Poseidon",
        "Private sandy cove & heated indoor spring pool",
        "20-minute direct coastal route to Keratea",
      ],
    },
    {
      id: "rh-vincci-evereden",
      kind: "hotel",
      title: "Vincci EverEden Beach Resort",
      subtitle: "Anavyssos Bay • Athens Riviera",
      starRating: 4,
      zone: "athens_riviera",
      distanceToOrion: "18 min drive (16 km) to Orion Estate",
      roomOrFareType: "Superior Sea View Room",
      boardBasis: "Buffet Breakfast Included",
      cancellationDeadline: "Free cancellation until Mar 22, 2027 (23:59 EET)",
      ratehawkNetEur: Math.round(146 * nights * rooms),
      nights,
      portalDeepLink: buildRateHawkDeepLink("hotel", "vincci_evereden_beach_resort", params),
      highlights: [
        "Fastest 18-min drive to Orion Estate",
        "On-site spa & pine-shaded terraces",
        "Excellent B2B net rate value",
      ],
    },
    {
      id: "rh-the-margi",
      kind: "hotel",
      title: "The Margi Boutique Hotel",
      subtitle: "Vouliagmeni Peninsula • Athens Riviera",
      starRating: 5,
      zone: "athens_riviera",
      distanceToOrion: "28 min drive (26 km) to Orion Estate",
      roomOrFareType: "Executive Olive Grove King",
      boardBasis: "Organic Farm-to-Table Breakfast",
      cancellationDeadline: "Free cancellation until Mar 20, 2027 (16:00 EET)",
      ratehawkNetEur: Math.round(264 * nights * rooms),
      nights,
      portalDeepLink: buildRateHawkDeepLink("hotel", "the_margi_vouliagmeni", params),
      highlights: [
        "5 min from Vouliagmeni Thermal Lake",
        "Direct pickup on the 15:20 Riviera Shuttle",
        "Member of Small Luxury Hotels",
      ],
    },
    {
      id: "rh-athenarum-portus",
      kind: "hotel",
      title: "Athenarum Portus Life & Style Hotel",
      subtitle: "Leocharous 30, Piraeus • Port & Riviera Gateway",
      starRating: 4,
      zone: "athens_riviera",
      distanceToOrion: "45 min drive (44 km) to Orion Estate • Steps from Piraeus Ferries",
      roomOrFareType: "Superior Urban King Room",
      boardBasis: "Greek Artisan Breakfast Included",
      cancellationDeadline: "Free cancellation until Mar 22, 2027 (18:00 EET)",
      ratehawkNetEur: Math.round(136 * nights * rooms),
      nights,
      portalDeepLink: buildRateHawkDeepLink("hotel", "athenarum_portus_piraeus", params),
      highlights: [
        "Walkable to Piraeus hydrofoils for Hydra & Aegina",
        "Easy coastal highway access toward Keratea",
        "Strong 4-star B2B agent rate",
      ],
    },
  ];

  const centralHotels: RateHawkOption[] = [
    {
      id: "rh-electra-metropolis",
      kind: "hotel",
      title: "Electra Metropolis Athens",
      subtitle: "Syntagma / Plaka Edge • Central Athens",
      starRating: 5,
      zone: "central_athens",
      distanceToOrion: "45 min drive (41 km) • 3 min walk to 15:00 Shuttle",
      roomOrFareType: "Classic Acropolis-Side King",
      boardBasis: "Rooftop Buffet Breakfast Included",
      cancellationDeadline: "Free cancellation until Mar 22, 2027 (18:00 EET)",
      ratehawkNetEur: Math.round(215 * nights * rooms),
      nights,
      portalDeepLink: buildRateHawkDeepLink("hotel", "electra_metropolis_athens", params),
      highlights: [
        "Panoramic Acropolis rooftop restaurant",
        "3-minute walk to Syntagma Shuttle boarding",
        "Steps from Plaka & Ermou pedestrian lanes",
      ],
    },
    {
      id: "rh-athenswas-design",
      kind: "hotel",
      title: "AthensWas Design Hotel",
      subtitle: "Dionysiou Areopagitou • Acropolis Promenade",
      starRating: 5,
      zone: "central_athens",
      distanceToOrion: "45 min drive (42 km) • 8 min walk to Syntagma Shuttle",
      roomOrFareType: "Deluxe Veranda Suite",
      boardBasis: "A La Carte Breakfast Included",
      cancellationDeadline: "Free cancellation until Mar 21, 2027 (18:00 EET)",
      ratehawkNetEur: Math.round(208 * nights * rooms),
      nights,
      portalDeepLink: buildRateHawkDeepLink("hotel", "athenswas_design_hotel", params),
      highlights: [
        "Situated directly on the Acropolis pedestrian walk",
        "Private marble veranda overlooking Plaka",
        "Design Hotels collection property",
      ],
    },
    {
      id: "rh-grande-bretagne",
      kind: "hotel",
      title: "Hotel Grande Bretagne, a Luxury Collection Hotel",
      subtitle: "Syntagma Square • Central Athens Landmark",
      starRating: 5,
      zone: "central_athens",
      distanceToOrion: "45 min drive (42 km) • Directly at 15:00 Shuttle",
      roomOrFareType: "Deluxe Courtyard Room",
      boardBasis: "Winter Garden Breakfast Included",
      cancellationDeadline: "Free cancellation until Mar 23, 2027 (14:00 EET)",
      ratehawkNetEur: Math.round(379 * nights * rooms),
      nights,
      portalDeepLink: buildRateHawkDeepLink("hotel", "hotel_grande_bretagne", params),
      highlights: [
        "Iconic Athens grand palace on Syntagma Square",
        "Hosted shuttle boards right outside the square",
        "Historic rooftop view of the Parthenon",
      ],
    },
    {
      id: "rh-casual-kubic",
      kind: "hotel",
      title: "Casual Kubic Athens Hotel by Casual Hoteles",
      subtitle: "26-28 Agiou Konstantinou St • 304 m from Omonia",
      starRating: 4,
      zone: "central_athens",
      distanceToOrion: "45 min drive (43 km) • 10 min metro/walk to 15:00 Syntagma Shuttle",
      roomOrFareType: "Smart Double Kubic Room",
      boardBasis: "Buffet Breakfast Included",
      cancellationDeadline: "Free cancellation until Mar 22, 2027 (18:00 EET)",
      ratehawkNetEur: Math.round(128 * nights * rooms),
      nights,
      portalDeepLink: buildRateHawkDeepLink("hotel", "casual_kubic_athens", params),
      highlights: [
        "304 m from Omonia Metro & National Theatre",
        "Modern tech-forward rooms at accessible rates",
        "Quick link to Syntagma event shuttle",
      ],
    },
    {
      id: "rh-tins-athens",
      kind: "hotel",
      title: "Tins Athens",
      subtitle: "12 Aristotelous, Athens • 319 m from Omonia",
      starRating: 4,
      zone: "central_athens",
      distanceToOrion: "45 min drive (43 km) • 10 min metro/walk to 15:00 Syntagma Shuttle",
      roomOrFareType: "Boutique Double Room",
      boardBasis: "Breakfast Included",
      cancellationDeadline: "Free cancellation until Mar 22, 2027 (18:00 EET)",
      ratehawkNetEur: Math.round(118 * nights * rooms),
      nights,
      portalDeepLink: buildRateHawkDeepLink("hotel", "tins_athens", params),
      highlights: [
        "319 m from Omonia Square in Central Athens",
        "Great-value central boutique stay",
        "Convenient access to historic Athens & Syntagma",
      ],
    },
  ];

  const flightOptions: RateHawkOption[] = [
    {
      id: "rh-aegean-direct",
      kind: "flight",
      title: `Aegean Airlines Nonstop (${origin} → ATH)`,
      subtitle: "Star Alliance • Economy Flex (23 kg Checked Bag + Seat)",
      zone: "either",
      distanceToOrion: "25 min transfer from ATH Airport to Orion Estate",
      roomOrFareType: `${adults} Passenger(s) • Return Nonstop`,
      boardBasis: "Hot Mediterranean Meal & 23 kg Bag Included",
      cancellationDeadline: "Free date change / refundable up to 24h before departure",
      ratehawkNetEur: Math.round(274 * adults),
      nights,
      portalDeepLink: buildRateHawkDeepLink("flight", "aegean_ath", params),
      flightSummary: `${params.checkIn} Morning Arrival ATH • ${params.checkOut} Afternoon Return`,
      highlights: [
        "Direct daylight arrival with ample buffer before 16:00",
        "23 kg checked bag + carry-on included",
        "25 min drive from ATH to Keratea",
      ],
    },
    {
      id: "rh-lufthansa-swiss",
      kind: "flight",
      title: `Lufthansa / SWISS Business Saver (${origin} → ATH)`,
      subtitle: "Lounge Access & Priority Boarding",
      zone: "either",
      distanceToOrion: "25 min transfer from ATH Airport to Orion Estate",
      roomOrFareType: `${adults} Passenger(s) • Business Class Return`,
      boardBasis: "Lounge Access, 2×32 kg Bags & Fine Dining",
      cancellationDeadline: "Changeable with €70 fee; refundable prior to departure",
      ratehawkNetEur: Math.round(545 * adults),
      nights,
      portalDeepLink: buildRateHawkDeepLink("flight", "lufthansa_ath", params),
      flightSummary: `${params.checkIn} Midday Arrival ATH • ${params.checkOut} Late Afternoon Return`,
      highlights: [
        "Priority baggage for swift exit at ATH",
        "Business lounge access on departure & return",
        "Blocked middle seat for spring comfort",
      ],
    },
    {
      id: "rh-sky-express-value",
      kind: "flight",
      title: `Sky Express / British Airways Value (${origin} → ATH)`,
      subtitle: "Direct Return Fare • Standard Cabin + 1 Checked Bag",
      zone: "either",
      distanceToOrion: "25 min transfer from ATH Airport to Orion Estate",
      roomOrFareType: `${adults} Passenger(s) • Return Standard Fare`,
      boardBasis: "1×23 kg Checked Bag + Cabin Bag",
      cancellationDeadline: "Standard airline fare rules (72h change window)",
      ratehawkNetEur: Math.round(229 * adults),
      nights,
      portalDeepLink: buildRateHawkDeepLink("flight", "sky_express_ath", params),
      flightSummary: `${params.checkIn} Morning Arrival ATH • ${params.checkOut} Evening Return`,
      highlights: [
        "Lowest B2B consolidated agent fare",
        "Checked luggage included for event attire",
        "Smooth timing for March 25–28 stay",
      ],
    },
  ];

  if (params.tripComponent === "flight") {
    return flightOptions;
  }

  let selectedHotels: RateHawkOption[];
  const allHotels = [...rivieraHotels, ...centralHotels];
  const requested = params.preferredHotelName?.trim().toLowerCase();

  if (requested) {
    const matched = allHotels.filter(
      (h) =>
        h.title.toLowerCase().includes(requested) ||
        requested.includes(h.title.toLowerCase().split(" ")[0])
    );
    const others = (
      params.preferredZone === "athens_riviera"
        ? rivieraHotels
        : params.preferredZone === "central_athens"
        ? centralHotels
        : allHotels
    ).filter((h) => !matched.some((m) => m.id === h.id));
    selectedHotels = [...matched, ...others];
  } else if (params.preferredZone === "athens_riviera") {
    selectedHotels = [...rivieraHotels, centralHotels[0]];
  } else if (params.preferredZone === "central_athens") {
    selectedHotels = [...centralHotels, rivieraHotels[0]];
  } else {
    selectedHotels = [
      rivieraHotels[0],
      rivieraHotels[1],
      centralHotels[0],
      centralHotels[3],
    ];
  }

  if (params.tripComponent === "flight_hotel") {
    const baseFlightPerAdult = 258;
    const packages: RateHawkOption[] = selectedHotels.map((hotel, idx) => {
      const flightCost = Math.round((baseFlightPerAdult + idx * 14) * adults);
      return {
        ...hotel,
        id: `pkg-${hotel.id}`,
        kind: "package",
        title: `${hotel.title} + Return Flights (${origin} → ATH)`,
        subtitle: `${hotel.subtitle} • Bundled Agent Package`,
        roomOrFareType: `${hotel.roomOrFareType} + ${adults}× Return Economy (23 kg bag)`,
        ratehawkNetEur: hotel.ratehawkNetEur + flightCost,
        flightSummary: `Nonstop ${origin} → ATH (${params.checkIn} – ${params.checkOut})`,
        highlights: [
          ...hotel.highlights.slice(0, 2),
          `Includes ${adults}× return flights into ATH with checked luggage`,
        ],
      };
    });
    return requested ? packages : sortByBudget(packages, maxBudget);
  }

  return requested ? selectedHotels : sortByBudget(selectedHotels, maxBudget);
}

function sortByBudget(
  options: RateHawkOption[],
  maxBudget: number | null
): RateHawkOption[] {
  if (!maxBudget) return options;
  return [...options].sort((a, b) => {
    const aDiff = Math.abs(a.ratehawkNetEur - maxBudget);
    const bDiff = Math.abs(b.ratehawkNetEur - maxBudget);
    return aDiff - bDiff;
  });
}

function resolveSessionPath(): string {
  return path.join(process.cwd(), "ratehawk-session.json");
}

function loadStorageState(): Record<string, unknown> | string | undefined {
  const b64 = process.env.RATEHAWK_SESSION_JSON_BASE64?.trim();
  if (b64) {
    try {
      const decoded = Buffer.from(b64, "base64").toString("utf8");
      return JSON.parse(decoded) as Record<string, unknown>;
    } catch {
      // Fall through to file-based session check
    }
  }
  const filePath = resolveSessionPath();
  if (fs.existsSync(filePath)) {
    return filePath;
  }
  return undefined;
}

/**
 * Queries RateHawk B2B portal using Playwright when `RATEHAWK_MOCK_MODE=false`,
 * or returns calibrated Athens/Attica agent options in mock/dev mode.
 */
export async function scanRateHawkPortal(
  params: RateHawkSearchParams
): Promise<RateHawkScanResult> {
  const nights = calculateNights(params.checkIn, params.checkOut);
  const mockMode = process.env.RATEHAWK_MOCK_MODE !== "false";

  const baseSummary = {
    tripComponent: params.tripComponent,
    checkIn: params.checkIn,
    checkOut: params.checkOut,
    nights,
    adults: params.adults,
    childrenAges: params.childrenAges ?? [],
    rooms: params.rooms,
    departureAirport: params.departureAirport,
    preferredZone: params.preferredZone,
  };

  if (mockMode) {
    return {
      mode: "mock_dev",
      scannedAt: new Date().toISOString(),
      searchSummary: baseSummary,
      options: buildMockOptions(params, nights).slice(0, 4),
      notice:
        "Development preview mode active (RATEHAWK_MOCK_MODE=true). Set RATEHAWK_MOCK_MODE=false and run `npm run ratehawk:login` for live Playwright scraping.",
    };
  }

  // Live Playwright RateHawk Portal Worker
  const storageState = loadStorageState();
  const email = process.env.RATEHAWK_PORTAL_EMAIL?.trim();
  const password = process.env.RATEHAWK_PORTAL_PASSWORD?.trim();

  if (!storageState && (!email || !password)) {
    return {
      mode: "mock_dev",
      scannedAt: new Date().toISOString(),
      searchSummary: baseSummary,
      options: buildMockOptions(params, nights).slice(0, 4),
      notice:
        "No RateHawk session or credentials configured; returned calibrated preview rates instead.",
    };
  }

  let browser: import("playwright").Browser | null = null;
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext(
      storageState ? { storageState: storageState as never } : undefined
    );
    const page = await context.newPage();
    page.setDefaultTimeout(25_000);

    await page.goto("https://www.ratehawk.com/", {
      waitUntil: "domcontentloaded",
    });

    // If redirected to login or login form is visible, authenticate with credentials
    const loginInput = page.locator('input[type="email"], input[name="login"]').first();
    if ((await loginInput.count()) > 0 && email && password) {
      await loginInput.fill(email);
      const passInput = page.locator('input[type="password"]').first();
      await passInput.fill(password);
      await page.locator('button[type="submit"]').first().click();
      await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => {});

      const twoFactorVisible = await page
        .locator('input[name*="code"], input[name*="otp"], text=/two-factor|2fa|verification code/i')
        .first()
        .isVisible()
        .catch(() => false);
      if (twoFactorVisible) {
        throw new Error(
          "RateHawk requested 2FA verification. Run `npm run ratehawk:login` locally to capture an authenticated storageState."
        );
      }
    }

    // Navigate to Athens search query on RateHawk portal
    const guestsParam = `${params.adults}${
      params.childrenAges && params.childrenAges.length > 0
        ? `-${params.childrenAges.join(".")}`
        : ""
    }`;
    const searchUrl =
      params.tripComponent === "flight"
        ? `https://www.ratehawk.com/flights/search?from=${(
            params.departureAirport || "LHR"
          ).toUpperCase()}&to=ATH&depart=${params.checkIn}&return=${params.checkOut}&adults=${params.adults}`
        : `https://www.ratehawk.com/hotel/gr/athens/?dates=${params.checkIn}-${params.checkOut}&guests=${guestsParam}&rooms=${params.rooms}`;

    await page.goto(searchUrl, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(4_500);

    const extracted = await page.evaluate(() => {
      const cards = Array.from(
        document.querySelectorAll(
          '[data-testid*="hotel-card"], .zen-hotel-card, article[class*="hotel"]'
        )
      ).slice(0, 5);

      return cards
        .map((card, index) => {
          const titleEl = card.querySelector("h2, h3, a[class*='name']");
          const priceEl = card.querySelector(
            "[data-testid*='price'], [class*='price-value'], [class*='Price']"
          );
          const linkEl = card.querySelector("a[href]") as HTMLAnchorElement | null;
          const title = titleEl?.textContent?.trim() || "";
          const rawPrice = priceEl?.textContent?.replace(/[^\d.,]/g, "") || "";
          const price = Number.parseFloat(rawPrice.replace(",", "."));
          if (!title || Number.isNaN(price) || price <= 0) return null;
          return {
            id: `rh-live-${index}`,
            title,
            price,
            href: linkEl?.href || window.location.href,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);
    });

    if (extracted.length === 0) {
      return {
        mode: "live_playwright",
        scannedAt: new Date().toISOString(),
        searchSummary: baseSummary,
        options: buildMockOptions(params, nights).slice(0, 4),
        notice:
          "Connected to RateHawk portal; DOM layout returned no live cards for this selector set, so calibrated fallback rates are shown.",
      };
    }

    const liveOptions: RateHawkOption[] = extracted.map((item) => ({
      id: item.id,
      kind: params.tripComponent === "flight" ? "flight" : "hotel",
      title: item.title,
      subtitle:
        params.preferredZone === "athens_riviera"
          ? "Athens Riviera • Live RateHawk Result"
          : "Athens / Attica • Live RateHawk Result",
      starRating: 5,
      zone: params.preferredZone,
      distanceToOrion:
        params.preferredZone === "athens_riviera"
          ? "20–30 min drive to Orion Estate"
          : "40–45 min drive to Orion Estate",
      roomOrFareType: "Standard Double / B2B Agent Allotment",
      boardBasis: "Breakfast Included (Portal Rate)",
      cancellationDeadline: "Per RateHawk portal policy",
      ratehawkNetEur: Math.round(item.price),
      nights,
      portalDeepLink: item.href,
      highlights: [
        "Live RateHawk B2B agent quote",
        "Instant confirmation upon organizer ticketing",
      ],
    }));

    return {
      mode: "live_playwright",
      scannedAt: new Date().toISOString(),
      searchSummary: baseSummary,
      options: liveOptions,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "RateHawk Playwright scan failed";
    return {
      mode: "mock_dev",
      scannedAt: new Date().toISOString(),
      searchSummary: baseSummary,
      options: buildMockOptions(params, nights).slice(0, 4),
      notice: `${message} — fell back to calibrated B2B preview rates.`,
    };
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

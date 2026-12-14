import { SHOWCASE_HOTELS } from "@/data/accommodations";
import { CURATED_ACTIVITIES } from "@/data/activities";
import {
  CELEBRANT_NAME,
  EVENT_ARRIVAL_TIME,
  EVENT_DATE_ISO,
  EVENT_REVEAL_TIME,
  ORION_COORDS,
} from "@/data/event";
import { en } from "@/lib/i18n/en";

/**
 * Generates an authoritative, concise plain-text knowledge brief sourced
 * strictly from the website's verified data and translation dictionaries.
 * Tresor uses this to answer pre- and post-event questions without inventing facts.
 */
export function buildWebsiteKnowledgeBrief(): string {
  const timelineLines = en.timeline.stages
    .map(
      (s) =>
        `  - ${s.time} EET — ${s.title} (${s.subtitle}): ${s.description} [Etiquette: ${s.etiquetteNote}]`
    )
    .join("\n");

  const transferLines = Object.values(en.venue.zones)
    .map(
      (z) =>
        `  - ${z.label} (${z.originName}): ${z.driveTime}, ${z.distance}. Taxi/transfer est: ${z.taxiEstimate}. Shuttle: ${z.shuttleNote}`
    )
    .join("\n");

  const activityLines = CURATED_ACTIVITIES.map((a) => {
    const copy = en.explore.activities[a.id];
    return `  - ${copy.title} [${en.explore.regions[a.region]}] (${copy.durationLabel}, ${copy.distanceLabel}): ${copy.description} Tip: ${copy.insiderTip}`;
  }).join("\n");

  const hotelLines = SHOWCASE_HOTELS.map(
    (h) =>
      `  - ${h.name} (${h.stars}★, ${h.areaLabel}${
        h.address ? `, ${h.address}` : ""
      }): ${h.driveMinutesToOrion} min (${h.distanceKm} km) from Orion Estate. Indicative RateHawk ~€${h.indicativeRatehawkEur}/nt vs retail ~€${h.indicativeBookingEur}/nt. ${h.highlights.en}`
  ).join("\n");

  return `=== OFFICIAL WEBSITE KNOWLEDGE (TRESOR MUST ONLY STATE FACTS FROM HERE OR TOOL OUTPUTS) ===
EVENT OVERVIEW:
- Occasion: Surprise Retirement Celebration for ${CELEBRANT_NAME} (hosted by her children & sons-in-law).
- Date: Friday, ${EVENT_DATE_ISO} (March 26, 2027).
- Secret Guest Arrival: ${EVENT_ARRIVAL_TIME} EET (guests must be seated/in the courtyard by 17:10 EET; valet/parking attendants hide cars from main driveway before 17:10).
- Surprise Reveal: ${EVENT_REVEAL_TIME} EET.
- Discretion Rule: Strictly confidential surprise — guests must NOT post plans, invitations, or details on public social media. The site includes a "Safe Mode" button that switches the screen to a neutral "Athens & Attica Spring Travel Guide".
- Venue: ${en.venue.estateName}, ${en.venue.estateAddress} (Coordinates: ${ORION_COORDS.lat}° N, ${ORION_COORDS.lng}° E).
- On-Site Parking: 100+ free, illuminated, gated private parking spaces inside the grounds.

EVENING RUN-OF-SHOW (MARCH 26, 2027):
${timelineLines}
- Return Shuttles: Depart Orion Estate for Central Athens and the Riviera at 23:30 and 00:45.

RSVP & TRIBUTE:
- Reply deadline: February 10, 2027 via the RSVP & Tribute modal on the website.
- Guests can confirm attendance, party size, dietary needs/allergies (e.g., Vegetarian, Vegan, Gluten-Free, Pescatarian, Nut-Free), shuttle seats (Syntagma 15:00 or Riviera 15:20 or own transport), written memory, and optional private video/photo upload (MP4, MOV, WebM, JPG, PNG up to 50 MB).

TRANSFERS & LOGISTICS:
${transferLines}

MARCH CLIMATE & DRESS CODE:
- Late March Weather in Attica: ~17°C day / ~11°C evening, sunset at 18:42. Terrace heaters and cashmere wraps will be on hand.
- Dress Code: "Mediterranean Garden Chic" — ${en.venue.dressCodeTips.join(" ")}

MARCH 25 GREEK INDEPENDENCE DAY ADVISORY:
- ${en.explore.advisoryTitle}: ${en.explore.advisoryBody}

CURATED PRE- & POST-EVENT ATHENS ACTIVITIES (12 ACTIVITIES):
${activityLines}

SUGGESTED HOTELS ON WEBSITE:
${hotelLines}

MY ATHENS ITINERARY BUILDER:
- Guests can pick arrival/departure dates, pace (Relaxed, Balanced, Immersive), and themes to auto-curate a trip around the permanently locked Friday March 26 evening party, then Print/Save PDF or Export an .ICS calendar file.`;
}

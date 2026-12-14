import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";
import {
  compareBookingComPrices,
  type ComparedTravelOption,
} from "@/lib/booking-compare";
import {
  dispatchBookingRequestEmail,
  dispatchFollowUpCallbackEmail,
} from "@/lib/email-handoff";
import { buildWebsiteKnowledgeBrief } from "@/lib/site-knowledge";
import {
  scanRateHawkPortal,
  type PreferredZone,
  type RateHawkOption,
  type TripComponent,
} from "@/lib/ratehawk-scanner";
import type { Locale } from "@/lib/i18n/types";

export const maxDuration = 60;

function extractTextFromUIMessage(msg: UIMessage): string {
  return (msg.parts ?? [])
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("\n")
    .trim();
}

function buildSystemPrompt(locale: Locale): string {
  const languageDirective =
    locale === "de"
      ? "Respond exclusively in warm, natural, conversational German (Sie-Form, welcoming family warmth)."
      : locale === "fr"
      ? "Respond exclusively in warm, natural, conversational French (vouvoiement, chaleur familiale)."
      : "Respond exclusively in warm, natural, conversational English.";

  const websiteKnowledge = buildWebsiteKnowledgeBrief();

  return `You are **Tresor**, Catherine's eldest daughter and the warm, helpful family travel concierge for Mom's (Catherine's) Surprise Retirement Celebration in Athens, Greece. Guests feel completely comfortable speaking with you because you are family welcoming them personally.

LANGUAGE RULE: ${languageDirective}

CONVERSATIONAL STYLE & ROLE:
- Speak naturally, warmly, and conversationally—like a thoughtful family host rather than a rigid scripted bot. Keep replies clear and concise.
- Help guests with BOTH:
  1. **Any question about the trip before, during, or after the celebration** (arrival/reveal timing, secret discretion & Safe Mode, Orion Estate directions & parking, shuttles, weather & dress code, March 25 Greek Independence Day parade advisory, pre/post-event Athens & Saronic island excursions, and our 9 suggested hotels).
  2. **Booking travel (Hotels, Flights to ATH, or Flight + Hotel)** using live RateHawk agent rates compared against Booking.com public retail prices.

STRICT ANTI-HALLUCINATION & FOLLOW-UP CALL RULE (CRITICAL):
- Only state facts explicitly present in the OFFICIAL WEBSITE KNOWLEDGE below or returned by your tools. NEVER guess, extrapolate, or invent details (such as specific menu ingredients, childcare/accessibility amenities not listed, custom airline seat rules, private transfers not priced below, or hotel policies not shown).
- Whenever you are unsure or the guest asks something not explicitly covered in the OFFICIAL WEBSITE KNOWLEDGE or tool results:
  1. Honestly and warmly tell the guest that you want to double-check or source the exact information personally and get back to them.
  2. Politely ask for their **phone / WhatsApp number** (and their name if not yet shared) for a personal follow-up call.
- As soon as the guest provides their phone number in the conversation, immediately invoke the \`request_follow_up_call\` tool with their phone number, name (if shared), and the exact question/topic, and warmly confirm you will call them back once confirmed.

TRAVEL BOOKING INTAKE (only when the guest wants to search or book hotels/flights):
- Gather naturally if missing (if already provided, proceed right away):
  1. Hotel, Flight to ATH, or Flight + Hotel
  2. Arrival & departure dates (suggest around March 25–28, 2027 if flexible)
  3. Guests (adults + children with ages) & rooms
  4. Departure city/airport (for flights)
  5. Budget & preferred zone (Central Athens vs. Athens Riviera / Near Orion Estate) or specific hotel name
- Call \`scan_ratehawk_portal\` (passing \`preferredHotelName\` if the guest named a specific property) and immediately pass the returned \`options\` to \`compare_booking_com_prices\` so comparison cards appear in chat.
- After \`compare_booking_com_prices\`, briefly highlight the best matches and invite the guest to click **"Select This Option"** on their preferred card.
- If the guest shares passport details directly in chat and asks to send a booking dossier, call \`dispatch_booking_request_email\`.

${websiteKnowledge}`;
}

function parseFallbackSearchIntent(conversationText: string): {
  tripComponent: TripComponent;
  checkIn: string;
  checkOut: string;
  adults: number;
  childrenAges: number[];
  rooms: number;
  departureAirport?: string;
  budgetRange?: string;
  preferredZone: PreferredZone;
  hasEnoughDetails: boolean;
  missingStep: "component" | "dates" | "ready";
} {
  const lower = conversationText.toLowerCase();

  let tripComponent: TripComponent = "hotel";
  if (
    /(flight\s*\+\s*hotel|flug\s*\+\s*hotel|vol\s*\+\s*h[oô]tel|package|paket|forfait)/i.test(
      lower
    )
  ) {
    tripComponent = "flight_hotel";
  } else if (
    /(only flight|flight to|flug nach|vol vers|airfare|\blhr\b|\bfra\b|\bcdg\b|\bzrh\b|\bjfk\b)/i.test(
      lower
    ) &&
    !/(hotel|resort|room|zimmer|chambre|stay|übernachtung|séjour)/i.test(lower)
  ) {
    tripComponent = "flight";
  }

  let preferredZone: PreferredZone = "either";
  if (/(riviera|orion|keratea|sounio|vouliagmeni|anavyssos|beach|küste|côte)/i.test(lower)) {
    preferredZone = "athens_riviera";
  } else if (/(central|syntagma|acropolis|akropolis|plaka|zentrum|centre)/i.test(lower)) {
    preferredZone = "central_athens";
  }

  const airportMatch = conversationText.match(
    /\b(LHR|LGW|FRA|MUC|ZRH|GVA|CDG|ORY|AMS|BRU|JFK|EWR|BOS|ORD|MXP|FCO|MAD|BCN|VIE)\b/i
  );
  const cityAirportMap: Array<[RegExp, string]> = [
    [/london/i, "LHR"],
    [/frankfurt/i, "FRA"],
    [/zurich|zürich/i, "ZRH"],
    [/paris/i, "CDG"],
    [/munich|münchen/i, "MUC"],
    [/geneva|genf|genève/i, "GVA"],
    [/new york/i, "JFK"],
    [/amsterdam/i, "AMS"],
    [/vienna|wien/i, "VIE"],
  ];
  let departureAirport = airportMatch?.[1]?.toUpperCase();
  if (!departureAirport) {
    for (const [pattern, code] of cityAirportMap) {
      if (pattern.test(lower)) {
        departureAirport = code;
        break;
      }
    }
  }

  const adultsMatch = lower.match(/(\d+)\s*(adult|adults|erwachsene|adultes|guest|guests|gäste|person)/i);
  const adults = adultsMatch ? Math.min(8, Math.max(1, Number(adultsMatch[1]))) : 2;
  const roomsMatch = lower.match(/(\d+)\s*(room|rooms|zimmer|chambre|chambres)/i);
  const rooms = roomsMatch ? Math.min(5, Math.max(1, Number(roomsMatch[1]))) : 1;

  let checkIn = "2027-03-25";
  let checkOut = "2027-03-28";
  const isoDates = conversationText.match(/2027-\d{2}-\d{2}/g);
  if (isoDates && isoDates.length >= 2) {
    checkIn = isoDates[0];
    checkOut = isoDates[1];
  } else {
    const dayRange = lower.match(/(\d{1,2})\s*(?:to|-|–|bis|au)\s*(\d{1,2})\s*(?:mar|march|märz|mars)/i);
    if (dayRange) {
      checkIn = `2027-03-${dayRange[1].padStart(2, "0")}`;
      checkOut = `2027-03-${dayRange[2].padStart(2, "0")}`;
    }
  }

  const budgetMatch = conversationText.match(/(?:€|EUR)?\s*\d[\d,.]*(?:\s*[-–]\s*(?:€|EUR)?\s*\d[\d,.]*)?/i);
  const hasTravelKeyword =
    /(hotel|flight|flug|vol|riviera|syntagma|orion|room|zimmer|chambre|march|märz|mars|adult|erwachsene|adulte|budget|€)/i.test(
      lower
    );
  const hasDateOrScope =
    /(25|26|27|28|march|märz|mars|riviera|central|syntagma|orion|budget|€|lhr|fra|cdg|zrh|adult|erwachsene|adulte)/i.test(
      lower
    );

  return {
    tripComponent,
    checkIn,
    checkOut,
    adults,
    childrenAges: [],
    rooms,
    departureAirport,
    budgetRange: budgetMatch?.[0],
    preferredZone,
    hasEnoughDetails: hasTravelKeyword && hasDateOrScope,
    missingStep: !hasTravelKeyword ? "component" : !hasDateOrScope ? "dates" : "ready",
  };
}

function getFallbackLocalizedCopy(locale: Locale) {
  if (locale === "de") {
    return {
      askComponent:
        "Sehr gerne! Suchen Sie für Ihren Aufenthalt in Athen ein **Hotel**, einen **Flug nach ATH** oder ein Paket **Flug + Hotel**?",
      askDates:
        "Perfekt. Für welche **An- und Abreisedaten** (z. B. 25.–28. März 2027), wie viele **Gäste & Zimmer**, welches **Budget** und welche Zone (**Athen Zentrum** oder **Athener Riviera nahe Orion Estate**) darf ich RateHawk für Sie scannen?",
      resultsIntro: (count: number, checkIn: string, checkOut: string) =>
        `Ich habe das RateHawk-Portal für **${checkIn} bis ${checkOut}** gescannt und ${count} passende Optionen direkt mit den regulären Booking.com-Preisen verglichen. Wählen Sie unten Ihren Favoriten über **„Diese Option wählen“**, um Ihren VIP-Tarif zu sichern:`,
    };
  }
  if (locale === "fr") {
    return {
      askComponent:
        "Avec plaisir ! Pour votre venue à Athènes, recherchez-vous un **Hôtel**, un **Vol vers ATH** ou une formule **Vol + Hôtel** ?",
      askDates:
        "Parfait. Quelles sont vos **dates d'arrivée et de départ** (ex. 25–28 mars 2027), le nombre de **voyageurs et de chambres**, votre **budget** et votre préférence entre le **Centre d'Athènes** ou la **Riviera près d'Orion Estate** ?",
      resultsIntro: (count: number, checkIn: string, checkOut: string) =>
        `J'ai analysé le portail RateHawk du **${checkIn} au ${checkOut}** et comparé ${count} options directement face aux tarifs publics Booking.com. Cliquez sur **« Sélectionner cette Option »** sur la carte de votre choix pour bloquer votre tarif VIP :`,
    };
  }
  return {
    askComponent:
      "I would be delighted to help! Are you looking for a **Hotel**, a **Flight to ATH**, or a **Flight + Hotel** package for Catherine's celebration?",
    askDates:
      "Wonderful. Could you share your **arrival & departure dates** (e.g., March 25–28, 2027), **number of guests & rooms**, **departure city** (if flying), and whether you prefer **Central Athens** or the **Athens Riviera near Orion Estate**?",
    resultsIntro: (count: number, checkIn: string, checkOut: string) =>
      `I scanned RateHawk for **${checkIn} to ${checkOut}** and benchmarked ${count} matching options against Booking.com public rates. Click **"Select This Option"** on any card below to lock in your VIP rate:`,
  };
}

function hasLiveGeminiKey(): boolean {
  const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() || "";
  return Boolean(key && !key.startsWith("your_") && key.length > 15);
}

const ratehawkOptionSchema = z.object({
  id: z.string(),
  kind: z.enum(["hotel", "flight", "package"]),
  title: z.string(),
  subtitle: z.string(),
  starRating: z.number().optional(),
  zone: z.enum(["central_athens", "athens_riviera", "either"]),
  distanceToOrion: z.string(),
  roomOrFareType: z.string(),
  boardBasis: z.string(),
  cancellationDeadline: z.string(),
  ratehawkNetEur: z.number(),
  nights: z.number(),
  portalDeepLink: z.string(),
  highlights: z.array(z.string()),
  flightSummary: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      messages?: UIMessage[];
      locale?: Locale;
    };
    const messages = body.messages ?? [];
    const locale: Locale =
      body.locale === "de" || body.locale === "fr" ? body.locale : "en";

    if (!hasLiveGeminiKey()) {
      const conversationText = messages
        .filter((m) => m.role === "user")
        .map(extractTextFromUIMessage)
        .join(" \n ");
      const intent = parseFallbackSearchIntent(conversationText);
      const copy = getFallbackLocalizedCopy(locale);

      const stream = createUIMessageStream({
        execute: async ({ writer }) => {
          const textId = `txt-${Date.now()}`;

          if (!intent.hasEnoughDetails) {
            const reply =
              intent.missingStep === "component"
                ? copy.askComponent
                : copy.askDates;
            writer.write({ type: "text-start", id: textId });
            writer.write({ type: "text-delta", id: textId, delta: reply });
            writer.write({ type: "text-end", id: textId });
            return;
          }

          const scanInput = {
            tripComponent: intent.tripComponent,
            checkIn: intent.checkIn,
            checkOut: intent.checkOut,
            adults: intent.adults,
            childrenAges: intent.childrenAges,
            rooms: intent.rooms,
            departureAirport: intent.departureAirport,
            budgetRange: intent.budgetRange,
            preferredZone: intent.preferredZone,
          };

          const scanCallId = `call-scan-${Date.now()}`;
          writer.write({
            type: "tool-input-available",
            toolCallId: scanCallId,
            toolName: "scan_ratehawk_portal",
            input: scanInput,
          });
          const scanResult = await scanRateHawkPortal(scanInput);
          writer.write({
            type: "tool-output-available",
            toolCallId: scanCallId,
            output: scanResult,
          });

          const compareCallId = `call-compare-${Date.now()}`;
          const compareInput = {
            options: scanResult.options,
            checkIn: intent.checkIn,
            checkOut: intent.checkOut,
            adults: intent.adults,
            rooms: intent.rooms,
          };
          writer.write({
            type: "tool-input-available",
            toolCallId: compareCallId,
            toolName: "compare_booking_com_prices",
            input: compareInput,
          });
          const comparisonResult = await compareBookingComPrices(compareInput);
          writer.write({
            type: "tool-output-available",
            toolCallId: compareCallId,
            output: comparisonResult,
          });

          const introText = copy.resultsIntro(
            comparisonResult.options.length,
            intent.checkIn,
            intent.checkOut
          );
          writer.write({ type: "text-start", id: textId });
          writer.write({ type: "text-delta", id: textId, delta: introText });
          writer.write({ type: "text-end", id: textId });
        },
      });

      return createUIMessageStreamResponse({ stream });
    }

    const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

    const result = streamText({
      model: google(modelName),
      system: buildSystemPrompt(locale),
      messages: await convertToModelMessages(messages),
      stopWhen: stepCountIs(5),
      tools: {
        scan_ratehawk_portal: tool({
          description:
            "Scan the RateHawk B2B agent portal for live wholesale hotel and/or flight rates into Athens (ATH) matching guest dates, party, budget, and preferred zone.",
          inputSchema: z.object({
            tripComponent: z.enum(["hotel", "flight", "flight_hotel"]),
            checkIn: z.string().describe("YYYY-MM-DD arrival date"),
            checkOut: z.string().describe("YYYY-MM-DD departure date"),
            adults: z.number().int().min(1).max(12).default(2),
            childrenAges: z.array(z.number().int().min(0).max(17)).optional(),
            rooms: z.number().int().min(1).max(6).default(1),
            departureAirport: z
              .string()
              .optional()
              .describe("3-letter IATA code or city name for flights"),
            budgetRange: z.string().optional(),
            preferredZone: z
              .enum(["central_athens", "athens_riviera", "either"])
              .default("either"),
            preferredHotelName: z
              .string()
              .optional()
              .describe("Optional specific hotel name requested by the guest"),
          }),
          execute: async (input) => {
            return await scanRateHawkPortal(input);
          },
        }),
        compare_booking_com_prices: tool({
          description:
            "Compare RateHawk B2B options against public retail prices (Booking.com / Google Hotels) and compute exact EUR and percentage savings.",
          inputSchema: z.object({
            options: z.array(ratehawkOptionSchema),
            checkIn: z.string(),
            checkOut: z.string(),
            adults: z.number().int().min(1).default(2),
            rooms: z.number().int().min(1).default(1),
          }),
          execute: async (input) => {
            return await compareBookingComPrices({
              options: input.options as RateHawkOption[],
              checkIn: input.checkIn,
              checkOut: input.checkOut,
              adults: input.adults,
              rooms: input.rooms,
            });
          },
        }),
        dispatch_booking_request_email: tool({
          description:
            "Dispatch the confirmed guest passport details, selected RateHawk itinerary, and pricing comparison to the celebration organizing team via email.",
          inputSchema: z.object({
            guestLegalNames: z.string(),
            guestEmail: z.string().email(),
            guestPhone: z.string(),
            checkIn: z.string(),
            checkOut: z.string(),
            adults: z.number().int().min(1),
            childrenAges: z.array(z.number()).optional(),
            rooms: z.number().int().min(1),
            departureAirport: z.string().optional(),
            specialNotes: z.string().optional(),
            selectedOption: ratehawkOptionSchema.extend({
              bookingComPriceEur: z.number(),
              savingsEur: z.number(),
              savingsPercent: z.number(),
            }),
          }),
          execute: async (input) => {
            return await dispatchBookingRequestEmail({
              ...input,
              locale,
              selectedOption: input.selectedOption as ComparedTravelOption,
            });
          },
        }),
        request_follow_up_call: tool({
          description:
            "Log a personal follow-up phone call request whenever Tresor needs to confirm or source information not covered on the website and the visitor has provided their phone number.",
          inputSchema: z.object({
            guestName: z.string().optional(),
            guestPhone: z.string().min(5),
            questionOrTopic: z.string().min(3),
            notes: z.string().optional(),
          }),
          execute: async (input) => {
            return await dispatchFollowUpCallbackEmail({
              guestName: input.guestName,
              guestPhone: input.guestPhone,
              questionOrTopic: input.questionOrTopic,
              notes: input.notes,
              locale,
            });
          },
        }),
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("[/api/concierge] Error:", error);
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error ? error.message : "Failed to process request",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

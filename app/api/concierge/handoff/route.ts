import { NextResponse } from "next/server";
import { z } from "zod";
import { dispatchBookingRequestEmail } from "@/lib/email-handoff";

const handoffRequestSchema = z.object({
  guestLegalNames: z.string().min(2),
  guestEmail: z.string().email(),
  guestPhone: z.string().min(5),
  locale: z.enum(["en", "de", "fr"]).default("en"),
  checkIn: z.string().min(4),
  checkOut: z.string().min(4),
  adults: z.number().int().min(1).default(2),
  childrenAges: z.array(z.number()).optional(),
  rooms: z.number().int().min(1).default(1),
  departureAirport: z.string().optional(),
  specialNotes: z.string().optional(),
  selectedOption: z.object({
    id: z.string(),
    kind: z.enum(["hotel", "flight", "package"]),
    title: z.string(),
    subtitle: z.string(),
    roomOrFareType: z.string(),
    boardBasis: z.string(),
    distanceToOrion: z.string(),
    cancellationDeadline: z.string(),
    ratehawkNetEur: z.number(),
    bookingComPriceEur: z.number(),
    savingsEur: z.number(),
    savingsPercent: z.number(),
    portalDeepLink: z.string(),
  }),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = handoffRequestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid booking handoff payload",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await dispatchBookingRequestEmail(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("[/api/concierge/handoff] Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to dispatch booking dossier",
      },
      { status: 500 }
    );
  }
}

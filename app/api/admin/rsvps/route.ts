import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getStorageMode, listRsvpRecords } from "@/lib/rsvp-storage";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rsvps = await listRsvpRecords();
    const summary = rsvps.reduce(
      (acc, r) => {
        acc.totalResponses += 1;
        if (r.attending) {
          acc.attendingResponses += 1;
          acc.attendingGuests += r.partySize;
          if (r.shuttle === "syntagma") acc.syntagmaShuttleSeats += r.shuttleSeats;
          if (r.shuttle === "riviera") acc.rivieraShuttleSeats += r.shuttleSeats;
        } else {
          acc.declinedResponses += 1;
        }
        acc.totalMediaFiles += r.media?.length ?? 0;
        return acc;
      },
      {
        totalResponses: 0,
        attendingResponses: 0,
        attendingGuests: 0,
        declinedResponses: 0,
        syntagmaShuttleSeats: 0,
        rivieraShuttleSeats: 0,
        totalMediaFiles: 0,
      }
    );

    return NextResponse.json({
      storageMode: getStorageMode(),
      summary,
      rsvps,
    });
  } catch (error) {
    console.error("[/api/admin/rsvps] Error:", error);
    return NextResponse.json(
      { error: "Failed to load RSVP records." },
      { status: 500 }
    );
  }
}

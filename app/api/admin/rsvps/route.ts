import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  getStorageMode,
  listBookingRecords,
  listCallbackRecords,
  listRsvpRecords,
} from "@/lib/rsvp-storage";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [rsvps, bookings, callbacks] = await Promise.all([
      listRsvpRecords(),
      listBookingRecords(),
      listCallbackRecords(),
    ]);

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
        totalBookings: bookings.length,
        totalCallbacks: callbacks.length,
      }
    );

    return NextResponse.json({
      storageMode: getStorageMode(),
      summary,
      rsvps,
      bookings,
      callbacks,
    });
  } catch (error) {
    console.error("[/api/admin/rsvps] Error:", error);
    return NextResponse.json(
      { error: "Failed to load organizer vault records." },
      { status: 500 }
    );
  }
}

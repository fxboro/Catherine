import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { deleteBookingRecord, isValidBookingRef } from "@/lib/rsvp-storage";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ referenceId: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { referenceId } = await context.params;
  if (!isValidBookingRef(referenceId)) {
    return NextResponse.json(
      { error: "Invalid booking reference ID." },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteBookingRecord(referenceId);
    if (!deleted) {
      return NextResponse.json({ error: "Booking request not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, referenceId });
  } catch (error) {
    console.error("[/api/admin/bookings DELETE] Error:", error);
    return NextResponse.json(
      { error: "Failed to delete booking request." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { deleteRsvpRecord, isValidReferenceId } from "@/lib/rsvp-storage";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ referenceId: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { referenceId } = await context.params;
  if (!isValidReferenceId(referenceId)) {
    return NextResponse.json(
      { error: "Invalid RSVP reference ID." },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteRsvpRecord(referenceId);
    if (!deleted) {
      return NextResponse.json({ error: "RSVP not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, referenceId });
  } catch (error) {
    console.error("[/api/admin/rsvps DELETE] Error:", error);
    return NextResponse.json(
      { error: "Failed to delete RSVP record." },
      { status: 500 }
    );
  }
}

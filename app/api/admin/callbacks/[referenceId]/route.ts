import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { deleteCallbackRecord, isValidCallbackRef } from "@/lib/rsvp-storage";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ referenceId: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { referenceId } = await context.params;
  if (!isValidCallbackRef(referenceId)) {
    return NextResponse.json(
      { error: "Invalid callback reference ID." },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteCallbackRecord(referenceId);
    if (!deleted) {
      return NextResponse.json({ error: "Callback request not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, referenceId });
  } catch (error) {
    console.error("[/api/admin/callbacks DELETE] Error:", error);
    return NextResponse.json(
      { error: "Failed to delete callback request." },
      { status: 500 }
    );
  }
}

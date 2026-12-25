import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { listRsvpRecords } from "@/lib/rsvp-storage";

function csvCell(value: string | number | boolean): string {
  const s = String(value ?? "");
  return `"${s.replaceAll('"', '""')}"`;
}

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rsvps = await listRsvpRecords();
  const header = [
    "Reference ID",
    "Submitted At",
    "Language",
    "Full Name",
    "Email",
    "Attending",
    "Party Size",
    "Shuttle",
    "Shuttle Seats",
    "Dietary",
    "Written Memory",
    "Attached Media",
  ];

  const rows = rsvps.map((r) => [
    csvCell(r.referenceId),
    csvCell(r.submittedAt),
    csvCell(r.locale.toUpperCase()),
    csvCell(r.fullName),
    csvCell(r.email),
    csvCell(r.attending ? "Yes" : "No"),
    csvCell(r.partySize),
    csvCell(r.shuttle),
    csvCell(r.shuttleSeats),
    csvCell(r.dietary),
    csvCell(r.memory),
    csvCell((r.media ?? []).map((m) => m.originalName).join("; ")),
  ]);

  const csv = `\uFEFF${[header.map(csvCell).join(","), ...rows.map((row) => row.join(","))].join("\r\n")}`;

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="orion-rsvps-2027.csv"',
      "Cache-Control": "no-store",
    },
  });
}

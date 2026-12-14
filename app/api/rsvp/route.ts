import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const attending = String(formData.get("attending") ?? "yes") === "yes";
    const partySize = Math.max(1, Number(formData.get("partySize") ?? 1));
    const dietary = String(formData.get("dietary") ?? "").trim();
    const shuttle = String(formData.get("shuttle") ?? "none").trim();
    const shuttleSeats = Math.max(0, Number(formData.get("shuttleSeats") ?? 0));
    const memory = String(formData.get("memory") ?? "").trim();
    const locale = String(formData.get("locale") ?? "en").trim();
    const tributeFile = formData.get("tributeFile");

    if (!fullName || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid guest name and email address are required." },
        { status: 400 }
      );
    }

    const referenceId = `RSVP-2027-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const dossiersDir = path.join(process.cwd(), ".local-dossiers");
    await fs.mkdir(dossiersDir, { recursive: true });

    let savedTributeFile: string | null = null;
    if (tributeFile instanceof File && tributeFile.size > 0) {
      if (tributeFile.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "Uploaded tribute file exceeds 50 MB limit." },
          { status: 400 }
        );
      }
      const tributesDir = path.join(dossiersDir, "tributes");
      await fs.mkdir(tributesDir, { recursive: true });
      const safeName = tributeFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const targetName = `${referenceId}-${safeName}`;
      const buffer = Buffer.from(await tributeFile.arrayBuffer());
      await fs.writeFile(path.join(tributesDir, targetName), buffer);
      savedTributeFile = targetName;
    }

    const rsvpRecord = {
      referenceId,
      submittedAt: new Date().toISOString(),
      locale,
      fullName,
      email,
      attending,
      partySize: attending ? partySize : 0,
      dietary,
      shuttle: attending ? shuttle : "none",
      shuttleSeats: attending && shuttle !== "none" ? shuttleSeats : 0,
      memory,
      tributeFile: savedTributeFile,
    };

    const rsvpLogPath = path.join(dossiersDir, "rsvps.json");
    let existing: unknown[] = [];
    try {
      const raw = await fs.readFile(rsvpLogPath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }
    existing.push(rsvpRecord);
    await fs.writeFile(rsvpLogPath, JSON.stringify(existing, null, 2), "utf8");

    return NextResponse.json({
      success: true,
      referenceId,
      record: rsvpRecord,
    });
  } catch (error) {
    console.error("[/api/rsvp] Error:", error);
    return NextResponse.json(
      { error: "Unable to save RSVP submission." },
      { status: 500 }
    );
  }
}

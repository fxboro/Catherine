import { NextResponse } from "next/server";
import {
  buildAdminCookieHeader,
  buildClearAdminCookieHeader,
  createAdminSessionToken,
  isAdminConfigured,
  isAdminRequest,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export async function GET(req: Request) {
  return NextResponse.json({
    configured: isAdminConfigured(),
    authenticated: isAdminRequest(req),
  });
}

export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "ADMIN_DASHBOARD_PASSWORD is not configured in environment variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as { password?: string };
    const password = String(body.password ?? "");
    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { error: "Incorrect organizer password." },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json({ success: true, authenticated: true });
    res.headers.set("Set-Cookie", buildAdminCookieHeader(token));
    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid sign-in request." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true, authenticated: false });
  res.headers.set("Set-Cookie", buildClearAdminCookieHeader());
  return res;
}

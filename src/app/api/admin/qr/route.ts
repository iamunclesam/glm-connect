import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getActiveQrState, regenerateQrState } from "@/lib/qr-state";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const qr = await getActiveQrState();
  return NextResponse.json({ qr });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const requestedBaseUrl =
    typeof body?.baseUrl === "string" ? body.baseUrl.trim() : "";

  const origin = `${request.nextUrl.protocol}//${request.nextUrl.host}`;
  let safeBaseUrl = origin;
  if (requestedBaseUrl) {
    try {
      const parsed = new URL(requestedBaseUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        safeBaseUrl = parsed.origin;
      }
    } catch {
      // fall back to request origin
    }
  }

  const qr = await regenerateQrState({
    baseUrl: safeBaseUrl,
    generatedBy: session.name,
  });

  return NextResponse.json({ qr }, { status: 201 });
}


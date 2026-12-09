import QRCode from "qrcode";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, getDiscipleshipSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { getActiveQrState } from "@/lib/qr-state";
import { DiscipleshipMember } from "@/models/DiscipleshipMember";

function resolveSafeTargetUrl(request: NextRequest, fallbackUrl: string): string {
  const requestedUrl = request.nextUrl.searchParams.get("url")?.trim();
  if (!requestedUrl) return fallbackUrl;

  try {
    const parsed = new URL(requestedUrl);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Fall back to active QR target or origin
  }
  return fallbackUrl;
}

export async function GET(request: NextRequest) {
  const adminSession = await getAdminSession();
  const memberSession = adminSession ? null : await getDiscipleshipSession();

  if (!adminSession && !memberSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!adminSession && memberSession) {
    await connectToDatabase();
    const member = await DiscipleshipMember.findById(memberSession.sub).lean();
    if (!member || member.status !== "approved") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const activeQr = await getActiveQrState();
  const origin = `${request.nextUrl.protocol}//${request.nextUrl.host}`;
  const defaultTarget = activeQr?.targetUrl || origin || env.siteUrl;
  const targetUrl = adminSession
    ? resolveSafeTargetUrl(request, defaultTarget)
    : defaultTarget;

  if (!adminSession && !activeQr) {
    return NextResponse.json(
      { error: "No QR code has been generated yet." },
      { status: 404 }
    );
  }

  const format = request.nextUrl.searchParams.get("format") === "png" ? "png" : "svg";
  const download = request.nextUrl.searchParams.get("download") === "1";

  if (format === "png") {
    const pngBuffer = await QRCode.toBuffer(targetUrl, {
      type: "png",
      width: 1024,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#141518",
        light: "#FFFFFF",
      },
    });

    return new NextResponse(new Uint8Array(pngBuffer), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
        ...(download
          ? { "Content-Disposition": 'attachment; filename="glm-connect-qr.png"' }
          : {}),
      },
    });
  }

  const svg = await QRCode.toString(targetUrl, {
    type: "svg",
    width: 512,
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: "#141518",
      light: "#FFFFFF",
    },
  });

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store",
      ...(download
        ? { "Content-Disposition": 'attachment; filename="glm-connect-qr.svg"' }
        : {}),
    },
  });
}

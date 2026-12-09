import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { PrayerRequest } from "@/models/PrayerRequest";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const docs = await PrayerRequest.find().sort({ createdAt: -1 }).limit(100).lean();

  return NextResponse.json({
    prayers: docs.map((p) => ({
      id: String(p._id),
      name: p.name || "Anonymous",
      phone: p.phone || "",
      email: p.email || "",
      requestText: p.requestText,
      isConfidential: Boolean(p.isConfidential),
      status: p.status,
      createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : null,
    })),
  });
}


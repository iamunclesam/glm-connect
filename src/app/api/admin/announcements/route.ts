import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { invalidateChurchBundleCache } from "@/lib/church-data";
import { connectToDatabase } from "@/lib/db";
import { announcementCreateSchema } from "@/lib/validation";
import { Announcement } from "@/models/Announcement";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const docs = await Announcement.find().sort({ priority: -1, createdAt: -1 }).lean();
  return NextResponse.json({
    announcements: docs.map((a) => ({
      id: String(a._id),
      title: a.title,
      message: a.message,
      badge: a.badge || "Announcement",
      isActive: Boolean(a.isActive),
      priority: Number(a.priority ?? 0),
    })),
  });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = announcementCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid announcement." },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const created = await Announcement.create(parsed.data);
  invalidateChurchBundleCache();
  return NextResponse.json(
    {
      announcement: {
        id: String(created._id),
        title: created.title,
        message: created.message,
        badge: created.badge,
        isActive: created.isActive,
        priority: created.priority,
      },
    },
    { status: 201 }
  );
}


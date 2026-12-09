import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { invalidateChurchBundleCache } from "@/lib/church-data";
import { connectToDatabase } from "@/lib/db";
import { eventCreateSchema } from "@/lib/validation";
import { EventItem } from "@/models/EventItem";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const events = await EventItem.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
  return NextResponse.json({
    events: events.map((e) => ({
      id: String(e._id),
      title: e.title,
      category: e.category || "Programme",
      dateLabel: e.dateLabel,
      timeLabel: e.timeLabel,
      location: e.location,
      description: e.description,
      isFeatured: Boolean(e.isFeatured),
      isActive: Boolean(e.isActive),
    })),
  });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = eventCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid event details." },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const created = await EventItem.create(parsed.data);
  invalidateChurchBundleCache();

  return NextResponse.json(
    {
      event: {
        id: String(created._id),
        title: created.title,
        category: created.category,
        dateLabel: created.dateLabel,
        timeLabel: created.timeLabel,
        location: created.location,
        description: created.description,
        isFeatured: created.isFeatured,
        isActive: created.isActive,
      },
    },
    { status: 201 }
  );
}


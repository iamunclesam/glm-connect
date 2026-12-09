import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { invalidateChurchBundleCache } from "@/lib/church-data";
import { connectToDatabase } from "@/lib/db";
import { eventCreateSchema } from "@/lib/validation";
import { EventItem } from "@/models/EventItem";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/events/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid event ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = eventCreateSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid event update." },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const updated = await EventItem.findByIdAndUpdate(id, parsed.data, { new: true }).lean();
  if (!updated) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
  invalidateChurchBundleCache();

  return NextResponse.json({
    event: {
      id: String(updated._id),
      title: updated.title,
      category: updated.category,
      dateLabel: updated.dateLabel,
      timeLabel: updated.timeLabel,
      location: updated.location,
      description: updated.description,
      isFeatured: updated.isFeatured,
      isActive: updated.isActive,
    },
  });
}

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/admin/events/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid event ID." }, { status: 400 });
  }

  await connectToDatabase();
  await EventItem.findByIdAndDelete(id);
  invalidateChurchBundleCache();
  return NextResponse.json({ ok: true });
}


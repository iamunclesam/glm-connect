import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { invalidateChurchBundleCache } from "@/lib/church-data";
import { connectToDatabase } from "@/lib/db";
import { announcementCreateSchema } from "@/lib/validation";
import { Announcement } from "@/models/Announcement";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/announcements/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid announcement ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = announcementCreateSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid announcement update." },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const updated = await Announcement.findByIdAndUpdate(id, parsed.data, { new: true }).lean();
  if (!updated) {
    return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
  }
  invalidateChurchBundleCache();

  return NextResponse.json({
    announcement: {
      id: String(updated._id),
      title: updated.title,
      message: updated.message,
      badge: updated.badge,
      isActive: updated.isActive,
      priority: updated.priority,
    },
  });
}

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/admin/announcements/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid announcement ID." }, { status: 400 });
  }

  await connectToDatabase();
  await Announcement.findByIdAndDelete(id);
  invalidateChurchBundleCache();
  return NextResponse.json({ ok: true });
}


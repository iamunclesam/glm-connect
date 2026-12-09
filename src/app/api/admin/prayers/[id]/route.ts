import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { prayerUpdateSchema } from "@/lib/validation";
import { PrayerRequest } from "@/models/PrayerRequest";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/prayers/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid prayer ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = prayerUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid status." },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const doc = await PrayerRequest.findByIdAndUpdate(
    id,
    { status: parsed.data.status },
    { new: true }
  ).lean();

  if (!doc) {
    return NextResponse.json({ error: "Prayer request not found." }, { status: 404 });
  }

  return NextResponse.json({
    prayer: {
      id: String(doc._id),
      name: doc.name || "Anonymous",
      phone: doc.phone || "",
      email: doc.email || "",
      requestText: doc.requestText,
      isConfidential: Boolean(doc.isConfidential),
      status: doc.status,
      createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    },
  });
}

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/admin/prayers/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid prayer ID." }, { status: 400 });
  }

  await connectToDatabase();
  await PrayerRequest.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}


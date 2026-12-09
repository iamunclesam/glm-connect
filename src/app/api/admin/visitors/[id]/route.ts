import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { visitorUpdateSchema } from "@/lib/validation";
import { serializeVisitor } from "@/lib/visitor-queries";
import { Visitor } from "@/models/Visitor";

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/admin/visitors/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid visitor ID." }, { status: 400 });
  }

  await connectToDatabase();
  const doc = await Visitor.findById(id).lean();
  if (!doc) {
    return NextResponse.json({ error: "Visitor not found." }, { status: 404 });
  }

  return NextResponse.json({ visitor: serializeVisitor(doc) });
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/visitors/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid visitor ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = visitorUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const visitor = await Visitor.findById(id);
  if (!visitor) {
    return NextResponse.json({ error: "Visitor not found." }, { status: 404 });
  }

  if (parsed.data.followUpStatus !== undefined) {
    visitor.followUpStatus = parsed.data.followUpStatus;
    if (parsed.data.followUpStatus === "Contacted" && !visitor.contactedAt) {
      visitor.contactedAt = new Date();
    }
    if (parsed.data.followUpStatus === "Connected") {
      if (!visitor.contactedAt) visitor.contactedAt = new Date();
      if (!visitor.connectedAt) visitor.connectedAt = new Date();
    }
    if (parsed.data.followUpStatus === "New") {
      visitor.contactedAt = null;
      visitor.connectedAt = null;
    }
  }

  if (parsed.data.notes !== undefined) {
    visitor.notes = parsed.data.notes;
  }

  await visitor.save();
  return NextResponse.json({ visitor: serializeVisitor(visitor) });
}

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/admin/visitors/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid visitor ID." }, { status: 400 });
  }

  await connectToDatabase();
  const deleted = await Visitor.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: "Visitor not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}


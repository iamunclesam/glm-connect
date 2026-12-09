import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { discipleshipApprovalSchema } from "@/lib/validation";
import { DiscipleshipMember } from "@/models/DiscipleshipMember";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/discipleship/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid member ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = discipleshipApprovalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid status value." },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const member = await DiscipleshipMember.findById(id);
  if (!member) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }

  member.status = parsed.data.status;
  if (parsed.data.status === "approved") {
    member.approvedAt = new Date();
    member.approvedBy = session.name;
    member.rejectedAt = null;
  } else if (parsed.data.status === "rejected") {
    member.rejectedAt = new Date();
  }

  await member.save();

  return NextResponse.json({
    member: {
      id: String(member._id),
      fullName: member.fullName,
      email: member.email,
      phone: member.phone || "",
      status: member.status,
      approvedBy: member.approvedBy || "",
      approvedAt: member.approvedAt ? member.approvedAt.toISOString() : null,
      createdAt: member.createdAt ? member.createdAt.toISOString() : null,
    },
  });
}

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/admin/discipleship/[id]">
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid member ID." }, { status: 400 });
  }

  await connectToDatabase();
  await DiscipleshipMember.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}


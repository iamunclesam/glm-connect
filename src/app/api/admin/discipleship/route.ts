import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { DiscipleshipMember } from "@/models/DiscipleshipMember";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const docs = await DiscipleshipMember.find().sort({ createdAt: -1 }).lean();

  return NextResponse.json({
    members: docs.map((m) => ({
      id: String(m._id),
      fullName: m.fullName,
      email: m.email,
      phone: m.phone || "",
      status: m.status,
      approvedBy: m.approvedBy || "",
      approvedAt: m.approvedAt ? new Date(m.approvedAt).toISOString() : null,
      createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : null,
    })),
  });
}


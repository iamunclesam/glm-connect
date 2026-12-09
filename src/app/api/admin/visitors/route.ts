import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import {
  buildVisitorMongoFilter,
  getVisitorAnalytics,
  serializeVisitor,
} from "@/lib/visitor-queries";
import { Visitor } from "@/models/Visitor";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    await ensureSeeded();

    const sp = request.nextUrl.searchParams;
    const filter = buildVisitorMongoFilter({
      q: sp.get("q") ?? undefined,
      status: sp.get("status") ?? undefined,
      firstTime: sp.get("firstTime") ?? undefined,
      from: sp.get("from") ?? undefined,
      to: sp.get("to") ?? undefined,
    });

    const page = Math.max(1, Number(sp.get("page") ?? "1") || 1);
    const limit = Math.min(100, Math.max(1, Number(sp.get("limit") ?? "25") || 25));
    const days = Math.min(60, Math.max(7, Number(sp.get("days") ?? "14") || 14));

    const [visitors, filteredTotal, analytics] = await Promise.all([
      Visitor.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Visitor.countDocuments(filter),
      getVisitorAnalytics(days),
    ]);

    return NextResponse.json({
      visitors: visitors.map(serializeVisitor),
      pagination: {
        page,
        limit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
      },
      analytics,
    });
  } catch (err) {
    console.error("GET /api/admin/visitors error:", err);
    return NextResponse.json(
      { error: "Unable to load visitor directory." },
      { status: 500 }
    );
  }
}

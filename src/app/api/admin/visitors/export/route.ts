import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { escapeCsvCell } from "@/lib/validation";
import { buildVisitorMongoFilter } from "@/lib/visitor-queries";
import { Visitor } from "@/models/Visitor";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const sp = request.nextUrl.searchParams;
  const filter = buildVisitorMongoFilter({
    q: sp.get("q") ?? undefined,
    status: sp.get("status") ?? undefined,
    firstTime: sp.get("firstTime") ?? undefined,
    from: sp.get("from") ?? undefined,
    to: sp.get("to") ?? undefined,
  });

  const visitors = await Visitor.find(filter).sort({ createdAt: -1 }).lean();

  const headers = [
    "Full Name",
    "Phone Number",
    "Email",
    "Residential Area",
    "Student / Occupation",
    "School / Occupation Details",
    "First Time Visiting",
    "How Heard About GLM",
    "Follow-Up Status",
    "Visit Count",
    "Consent Given",
    "Registered At",
    "Contacted At",
    "Notes",
  ];

  const rows = visitors.map((v) =>
    [
      v.fullName,
      v.phone,
      v.email || "",
      v.residentialArea || "",
      v.occupationType || "",
      v.occupationDetail || "",
      v.isFirstTime ? "Yes" : "No",
      v.heardAboutUs || "",
      v.followUpStatus,
      v.visitCount ?? 1,
      v.consentGiven ? "Yes" : "No",
      v.createdAt ? new Date(v.createdAt).toISOString() : "",
      v.contactedAt ? new Date(v.contactedAt).toISOString() : "",
      v.notes || "",
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  const csvBody = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="glm-visitors-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}


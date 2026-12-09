import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdminSession } from "@/lib/auth";
import { getPublicChurchBundle } from "@/lib/church-data";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { getActiveQrState } from "@/lib/qr-state";
import { ensureSeeded } from "@/lib/seed";
import { getVisitorAnalytics, serializeVisitor } from "@/lib/visitor-queries";
import { DiscipleshipMember } from "@/models/DiscipleshipMember";
import { PrayerRequest } from "@/models/PrayerRequest";
import { Visitor } from "@/models/Visitor";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

async function AdminContent() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  await connectToDatabase();
  await ensureSeeded();

  const [visitorDocs, analytics, prayerDocs, memberDocs, activeQr, bundle] =
    await Promise.all([
      Visitor.find().sort({ createdAt: -1 }).limit(50).lean(),
      getVisitorAnalytics(14),
      PrayerRequest.find().sort({ createdAt: -1 }).limit(50).lean(),
      DiscipleshipMember.find().sort({ createdAt: -1 }).lean(),
      getActiveQrState(),
      getPublicChurchBundle({ includeInactive: true }),
    ]);

  const initialVisitors = visitorDocs.map(serializeVisitor);
  const initialPrayers = prayerDocs.map((p) => ({
    id: String(p._id),
    name: p.name || "Anonymous",
    phone: p.phone || "",
    email: p.email || "",
    requestText: p.requestText,
    isConfidential: Boolean(p.isConfidential),
    status: p.status,
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : null,
  }));
  const initialDiscipleshipMembers = memberDocs.map((m) => ({
    id: String(m._id),
    fullName: m.fullName,
    email: m.email,
    phone: m.phone || "",
    status: m.status,
    approvedBy: m.approvedBy || "",
    approvedAt: m.approvedAt ? new Date(m.approvedAt).toISOString() : null,
    createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : null,
  }));

  return (
    <AdminDashboardClient
      admin={session}
      siteUrl={env.siteUrl}
      initialVisitors={initialVisitors}
      initialOverview={analytics.overview}
      initialSeries={analytics.series}
      initialPrayers={initialPrayers}
      initialDiscipleshipMembers={initialDiscipleshipMembers}
      initialQr={activeQr}
      initialSettings={bundle.settings}
      initialEvents={bundle.events}
      initialAnnouncements={bundle.announcements}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#F7F7F8] p-8">
          <div className="mx-auto max-w-6xl space-y-6">
            <div className="h-12 w-64 animate-pulse rounded bg-white" />
            <div className="h-64 w-full animate-pulse rounded-2xl bg-white" />
          </div>
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}

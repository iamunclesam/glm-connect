import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getDiscipleshipSession } from "@/lib/auth";
import { getPublicChurchBundle } from "@/lib/church-data";
import { connectToDatabase } from "@/lib/db";
import { getActiveQrState } from "@/lib/qr-state";
import { DiscipleshipMember } from "@/models/DiscipleshipMember";
import { DiscipleshipQrView } from "@/components/DiscipleshipQrView";

export const metadata: Metadata = {
  title: "Discipleship Unit QR Code",
  robots: { index: false, follow: false },
};

async function DiscipleshipQrContent() {
  await connection();
  const session = await getDiscipleshipSession();
  if (!session) {
    redirect("/discipleship/login");
  }

  await connectToDatabase();
  const member = await DiscipleshipMember.findById(session.sub).lean();
  if (!member || member.status !== "approved") {
    redirect("/discipleship/login");
  }

  const [qr, bundle] = await Promise.all([
    getActiveQrState(),
    getPublicChurchBundle(),
  ]);

  return (
    <DiscipleshipQrView
      memberName={member.fullName}
      ministryName={bundle.settings.ministryName}
      initialQr={qr}
    />
  );
}

export default function DiscipleshipQrPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center bg-[#F7F7F8] p-6">
          <div className="h-96 w-full max-w-md animate-pulse rounded-3xl bg-white" />
        </div>
      }
    >
      <DiscipleshipQrContent />
    </Suspense>
  );
}


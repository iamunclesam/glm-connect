import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { getPublicChurchBundle } from "@/lib/church-data";
import { RegistrationForm } from "@/components/RegistrationForm";
import { VisitorAppShell } from "@/components/VisitorAppShell";

export const metadata: Metadata = {
  title: "First-Timer Registration",
  description:
    "Connect with Gospel Labour Ministry in under 60 seconds. Register as a first-time visitor and save recommended welcome messages.",
};

async function RegisterShell() {
  await connection();
  const { settings, nextService } = await getPublicChurchBundle();
  return (
    <VisitorAppShell settings={settings} nextService={nextService}>
      <main id="main-content" className="flex min-h-0 flex-1 flex-col">
        <h1 className="visually-hidden">First-timer registration</h1>
        <RegistrationForm settings={settings} nextService={nextService} />
      </main>
    </VisitorAppShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="glm-app-frame">
          <div className="glm-phone">
            <div className="h-40 animate-pulse bg-[#E60000]" />
            <div className="flex-1 p-5">
              <div className="h-8 w-48 animate-pulse rounded bg-[#F0F1F3]" />
            </div>
          </div>
        </div>
      }
    >
      <RegisterShell />
    </Suspense>
  );
}

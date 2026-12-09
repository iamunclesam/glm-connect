import { connection } from "next/server";
import { Suspense } from "react";
import { getPublicChurchBundle } from "@/lib/church-data";
import { RegistrationForm } from "@/components/RegistrationForm";
import { VisitorAppShell } from "@/components/VisitorAppShell";

async function ConnectTool() {
  await connection();
  const { settings, nextService } = await getPublicChurchBundle();

  return (
    <VisitorAppShell settings={settings} nextService={nextService}>
      <main id="main-content" className="flex min-h-0 flex-1 flex-col">
        <h1 className="visually-hidden">GLM Connect registration</h1>
        <RegistrationForm settings={settings} nextService={nextService} />
      </main>
    </VisitorAppShell>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="glm-app-frame">
          <div className="glm-phone">
            <div className="h-40 animate-pulse bg-[#E60000]" />
            <div className="flex-1 space-y-3 p-5">
              <div className="h-6 w-40 animate-pulse rounded bg-[#F0F1F3]" />
              <div className="h-12 w-full animate-pulse rounded-xl bg-[#F7F7F8]" />
              <div className="h-12 w-full animate-pulse rounded-xl bg-[#F7F7F8]" />
            </div>
          </div>
        </div>
      }
    >
      <ConnectTool />
    </Suspense>
  );
}

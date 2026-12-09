import type { ReactNode } from "react";
import Link from "next/link";
import { GlmLogo } from "@/components/GlmLogo";
import type { PublicChurchSettings, ServiceTimeItem } from "@/lib/church-data";

export function VisitorAppShell({
  settings,
  nextService,
  children,
}: {
  settings: PublicChurchSettings;
  nextService: ServiceTimeItem | null;
  children: ReactNode;
}) {
  return (
    <div className="glm-app-frame">
      <div className="glm-phone">
        <header className="glm-app-hero">
          <div className="glm-home-indicator" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2">
            <GlmLogo compact inverted subtitle={settings.shortName} />
            <Link
              href="/discover"
              className="inline-flex min-h-9 items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/25"
            >
              Church Info
            </Link>
          </div>
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
            First-timer check-in
          </p>
          {nextService && (
            <p className="mt-2 inline-flex max-w-full items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              {nextService.day} · {nextService.time}
            </p>
          )}
        </header>
        <div className="glm-app-sheet">{children}</div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Download, LogOut, Printer, QrCode, RefreshCw } from "lucide-react";
import type { ActiveQrState } from "@/lib/qr-state";
import { GlmLogo } from "@/components/GlmLogo";

export function DiscipleshipQrView({
  memberName,
  ministryName,
  initialQr,
}: {
  memberName: string;
  ministryName: string;
  initialQr: ActiveQrState | null;
}) {
  const router = useRouter();
  const [qr, setQr] = useState<ActiveQrState | null>(initialQr);
  const [refreshing, setRefreshing] = useState(false);

  const checkLatestQr = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/discipleship/qr", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        router.push("/discipleship/login");
        return;
      }
      if (!res.ok) return;
      const json = await res.json();
      setQr(json.qr ?? null);
    } finally {
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    const interval = setInterval(() => {
      checkLatestQr();
    }, 10000);
    return () => clearInterval(interval);
  }, [checkLatestQr]);

  async function handleLogout() {
    await fetch("/api/discipleship/logout", { method: "POST" });
    router.push("/discipleship/login");
    router.refresh();
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F7F8]">
      <header className="no-print border-b border-[#E4E5E9] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/">
            <GlmLogo subtitle="Discipleship Unit · QR Only" />
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-[#525660] sm:inline">
              {memberName}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#D8DBE2] px-3.5 py-2 text-xs font-semibold text-[#141518] hover:bg-[#F7F7F8]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6"
      >
        {!qr ? (
          <section className="w-full max-w-md rounded-3xl border border-[#E4E5E9] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF2F2] text-[#E60000]">
              <QrCode className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-medium text-[#141518]">
              Waiting for Active QR Code
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#525660]">
              No active QR code has been generated yet. As soon as a church
              administrator generates or regenerates the QR code, it will appear here
              automatically.
            </p>
            <button
              type="button"
              onClick={checkLatestQr}
              disabled={refreshing}
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D8DBE2] px-5 py-2.5 text-sm font-semibold text-[#141518] hover:bg-[#F7F7F8]"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{refreshing ? "Checking..." : "Check Now"}</span>
            </button>
          </section>
        ) : (
          <section
            aria-label="Active GLM Connect QR Code"
            className="w-full max-w-md rounded-3xl border-2 border-[#E60000] bg-white p-7 text-center shadow-sm sm:p-9"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-[#E60000] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                Active QR · v{qr.version}
              </span>
              <button
                type="button"
                onClick={checkLatestQr}
                disabled={refreshing}
                className="no-print inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#E4E5E9] px-3 py-1 text-xs font-semibold text-[#525660] hover:text-[#141518]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-medium text-[#141518]">
              Welcome to {ministryName}
            </h1>
            <p className="mt-2 text-sm text-[#525660]">
              Ask first-time visitors to scan this code with their phone camera to
              connect.
            </p>

            <div className="mx-auto my-6 aspect-square w-64 rounded-2xl border border-[#E4E5E9] bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/discipleship/qr?format=svg&v=${encodeURIComponent(qr.token)}`}
                alt={`Active GLM Connect QR Code version ${qr.version}`}
                className="h-full w-full object-contain"
              />
            </div>

            <p className="text-xs text-[#525660]">
              Generated {new Date(qr.generatedAt).toLocaleString()}
            </p>

            <div className="no-print mt-6 flex flex-wrap justify-center gap-2.5">
              <a
                href={`/api/discipleship/qr?format=svg&download=1&v=${encodeURIComponent(qr.token)}`}
                download={`glm-connect-qr-v${qr.version}.svg`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#E60000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C40000]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>SVG</span>
              </a>
              <a
                href={`/api/discipleship/qr?format=png&download=1&v=${encodeURIComponent(qr.token)}`}
                download={`glm-connect-qr-v${qr.version}.png`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#D8DBE2] px-4 py-2 text-xs font-semibold text-[#141518] hover:bg-[#F7F7F8]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PNG</span>
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#D8DBE2] px-4 py-2 text-xs font-semibold text-[#141518] hover:bg-[#F7F7F8]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print</span>
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}


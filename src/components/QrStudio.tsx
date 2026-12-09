"use client";

import { useEffect, useId, useState } from "react";
import { Download, Printer, QrCode, RefreshCw, Sparkles } from "lucide-react";
import type { ActiveQrState } from "@/lib/qr-state";

export function QrStudio({
  defaultUrl,
  ministryName = "Gospel Labour Ministry",
  initialQr = null,
}: {
  defaultUrl: string;
  ministryName?: string;
  initialQr?: ActiveQrState | null;
}) {
  const inputId = useId();
  const [baseUrl, setBaseUrl] = useState(defaultUrl);
  const [activeQr, setActiveQr] = useState<ActiveQrState | null>(initialQr);
  const [regenerating, setRegenerating] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined" && defaultUrl.includes("localhost")) {
      setBaseUrl(window.location.origin);
    }
  }, [defaultUrl]);

  async function handleRegenerate() {
    setRegenerating(true);
    setNotice("");
    try {
      const res = await fetch("/api/admin/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseUrl }),
      });
      const json = await res.json();
      if (res.ok && json.qr) {
        setActiveQr(json.qr);
        setNotice(
          `QR Code v${json.qr.version} generated and published to the Discipleship Unit portal.`
        );
      } else {
        setNotice(json.error || "Unable to regenerate QR code.");
      }
    } catch {
      setNotice("Network error while regenerating QR code.");
    } finally {
      setRegenerating(false);
    }
  }

  const targetUrl = activeQr?.targetUrl || baseUrl;
  const encodedUrl = encodeURIComponent(targetUrl);
  const cacheBust = activeQr?.token ? `&v=${encodeURIComponent(activeQr.token)}` : "";
  const qrPreviewSrc = `/api/qr?format=svg&url=${encodedUrl}${cacheBust}`;

  return (
    <div className="space-y-8">
      <div className="no-print grid gap-6 rounded-3xl border border-[#E4E5E9] bg-white p-6 shadow-sm lg:grid-cols-12 lg:items-center sm:p-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF2F2] px-3 py-1 text-xs font-semibold text-[#B30000]">
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {activeQr
                  ? `Active QR v${activeQr.version} · Live on Discipleship Portal`
                  : "No Active QR Generated Yet"}
              </span>
            </span>
          </div>

          <h2 className="font-serif text-2xl font-medium text-[#141518] sm:text-3xl">
            Generate &amp; Manage Entrance QR Code
          </h2>
          <p className="text-sm leading-relaxed text-[#525660]">
            Click <strong>{activeQr ? "Regenerate QR Code" : "Generate QR Code"}</strong>{" "}
            to publish a fresh QR code. As soon as you generate it, it appears
            automatically on the QR-only page for approved Discipleship Unit members.
          </p>

          <div>
            <label
              htmlFor={inputId}
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#525660]"
            >
              Base Public Welcome Origin
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={inputId}
                type="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                className="glm-input"
              />
              <button
                type="button"
                onClick={() =>
                  setBaseUrl(
                    typeof window !== "undefined" ? window.location.origin : defaultUrl
                  )
                }
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#D8DBE2] px-4 text-sm font-semibold text-[#141518] hover:bg-[#F7F7F8]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Use Current Host</span>
              </button>
            </div>
          </div>

          {notice && (
            <p
              role="status"
              className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-xs font-semibold text-[#14532D]"
            >
              {notice}
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleRegenerate}
              disabled={regenerating}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#E60000] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C40000] disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>
                {regenerating
                  ? "Generating..."
                  : activeQr
                  ? "Regenerate QR Code"
                  : "Generate QR Code"}
              </span>
            </button>

            <a
              href={`/api/qr?format=svg&download=1&url=${encodedUrl}${cacheBust}`}
              download="glm-connect-qr.svg"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D8DBE2] bg-white px-5 py-3 text-sm font-semibold text-[#141518] transition-colors hover:bg-[#F7F7F8]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download SVG</span>
            </a>

            <a
              href={`/api/qr?format=png&download=1&url=${encodedUrl}${cacheBust}`}
              download="glm-connect-qr.png"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D8DBE2] bg-white px-5 py-3 text-sm font-semibold text-[#141518] transition-colors hover:bg-[#F7F7F8]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PNG (1024px)</span>
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D8DBE2] bg-[#F7F7F8] px-5 py-3 text-sm font-semibold text-[#141518] transition-colors hover:bg-[#EFEFF1]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print Entrance Standee</span>
            </button>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <div className="w-full max-w-[260px] rounded-2xl border border-[#E4E5E9] bg-[#F7F7F8] p-4 text-center">
            <div className="mx-auto aspect-square w-full overflow-hidden rounded-xl bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrPreviewSrc}
                alt={`QR code pointing to ${targetUrl}`}
                className="h-full w-full object-contain"
              />
            </div>
            <p className="mt-3 text-xs font-semibold text-[#141518]">
              {activeQr ? `Active QR v${activeQr.version}` : "Preview (Not yet published)"}
            </p>
          </div>
        </div>
      </div>

      {/* Print-ready Poster Card */}
      <section
        aria-label="Printable entrance banner preview"
        className="mx-auto max-w-lg rounded-3xl border-2 border-[#E60000] bg-white p-8 text-center shadow-sm sm:p-10"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-[#E60000] px-4 py-1 text-xs font-bold uppercase tracking-wider text-white">
          GLM Connect
        </div>
        <h3 className="mt-4 font-serif text-3xl font-medium text-[#141518]">
          Welcome to {ministryName}
        </h3>
        <p className="mt-2 text-sm text-[#525660]">
          First time with us? Scan the code with your phone camera to say hello, explore
          service times, and connect in under a minute.
        </p>

        <div className="mx-auto my-6 aspect-square w-56 rounded-2xl border border-[#E4E5E9] bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrPreviewSrc}
            alt={`Printable QR code for ${ministryName}`}
            className="h-full w-full object-contain"
          />
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-[#B30000]">
          No App Download Required
        </p>
        <p className="mt-1 font-mono text-xs text-[#525660] break-all">{targetUrl}</p>
      </section>
    </div>
  );
}

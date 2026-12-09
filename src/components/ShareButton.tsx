"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function ShareButton({
  title = "Welcome to Gospel Labour Ministry",
  text = "Worship with us at Gospel Labour Ministry! Scan or tap to connect via GLM Connect:",
  label = "Invite a Friend",
  variant = "secondary",
}: {
  title?: string;
  text?: string;
  label?: string;
  variant?: "primary" | "secondary";
}) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const shareUrl =
      typeof window !== "undefined" ? window.location.origin : "https://glmconnect.org";

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${text} ${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  }

  const classes =
    variant === "primary"
      ? "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#E60000] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C40000]"
      : "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D8DBE2] bg-white px-5 py-3 text-sm font-semibold text-[#141518] transition-colors hover:bg-[#F7F7F8]";

  return (
    <div className="inline-flex flex-col items-start">
      <button type="button" onClick={handleShare} className={classes}>
        {copied ? (
          <Check className="h-4 w-4 text-[#166534]" aria-hidden="true" />
        ) : (
          <Share2 className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{copied ? "Invite link copied!" : label}</span>
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {copied ? "Invitation link copied to clipboard." : ""}
      </span>
    </div>
  );
}


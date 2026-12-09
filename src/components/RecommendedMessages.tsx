"use client";

import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import type { RecommendedMessage } from "@/lib/recommended-messages";
import { formatMessagesForDownload } from "@/lib/recommended-messages";

function downloadTextFile(filename: string, contents: string) {
  const blob = new Blob([contents], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function RecommendedMessages({
  messages,
  ministryName,
}: {
  messages: RecommendedMessage[];
  ministryName: string;
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  async function copyMessage(item: RecommendedMessage) {
    try {
      await navigator.clipboard.writeText(item.body);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((current) => (current === item.id ? null : current)), 2000);
    } catch {
      downloadTextFile(`${item.id}.txt`, item.body);
    }
  }

  function downloadAll() {
    downloadTextFile(
      "glm-connect-recommended-messages.txt",
      formatMessagesForDownload(messages, ministryName)
    );
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2200);
  }

  return (
    <section aria-labelledby="recommended-messages-heading" className="mt-6 space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 id="recommended-messages-heading" className="text-base font-bold text-[#141518]">
            Recommended messages
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-[#525660]">
            Copy one, or download all to your phone.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={downloadAll}
        className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E60000] px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#C40000]"
      >
        {downloaded ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{downloaded ? "Saved to your downloads" : "Download recommended messages"}</span>
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {downloaded ? "Recommended messages downloaded." : ""}
      </span>

      <ul className="space-y-3">
        {messages.map((item) => {
          const copied = copiedId === item.id;
          return (
            <li
              key={item.id}
              className="rounded-2xl border border-[#E4E5E9] bg-[#FAFAFB] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#141518]">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[#525660]">{item.hint}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyMessage(item)}
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D8DBE2] bg-white px-3 text-xs font-semibold text-[#141518] transition-colors duration-200 hover:bg-[#F7F7F8]"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#141518]">
                {item.body}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

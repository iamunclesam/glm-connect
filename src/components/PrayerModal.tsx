"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, HeartHandshake, X } from "lucide-react";

export function PrayerModalButton({
  label = "Submit a Prayer Request",
  defaultName = "",
  defaultPhone = "",
  variant = "secondary",
  className = "",
}: {
  label?: string;
  defaultName?: string;
  defaultPhone?: string;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const nameId = useId();
  const phoneId = useId();
  const textId = useId();
  const textErrorId = useId();
  const confidentialId = useId();

  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [requestText, setRequestText] = useState("");
  const [isConfidential, setIsConfidential] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // Fallback for browsers without <dialog closedby="any"> support (e.g., Safari)
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      return () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }
  }, []);

  function openModal() {
    setError("");
    setSubmittedMsg("");
    setName(defaultName);
    setPhone(defaultPhone);
    dialogRef.current?.showModal();
  }

  function closeModal() {
    dialogRef.current?.close();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmed = requestText.trim();
    if (trimmed.length < 5) {
      setError("Please share your prayer request (at least 5 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/prayers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || "Anonymous",
          phone: phone.trim(),
          requestText: trimmed,
          isConfidential,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not submit your prayer request.");
        return;
      }
      setSubmittedMsg(
        json.message ||
          "Thank you. Our pastoral team will lift your request in prayer."
      );
      setRequestText("");
    } catch {
      setError("Network error while sending your prayer request.");
    } finally {
      setSubmitting(false);
    }
  }

  const buttonStyles =
    variant === "primary"
      ? "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#E60000] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C40000]"
      : variant === "ghost"
      ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#141518] transition-colors hover:bg-[#F7F7F8]"
      : "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D8DBE2] bg-white px-5 py-3 text-sm font-semibold text-[#141518] transition-colors hover:bg-[#F7F7F8]";

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className={`${buttonStyles} ${className}`}
      >
        <HeartHandshake className="h-4 w-4 text-[#E60000]" aria-hidden="true" />
        <span>{label}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="glm-dialog"
      >
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B30000]">
                Pastoral Care
              </p>
              <h1 id={titleId} className="mt-1 text-xl font-bold text-[#141518]">
                Share a Prayer Request
              </h1>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close prayer request dialog"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#525660] transition-colors hover:bg-[#F2F3F5] hover:text-[#141518]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {submittedMsg ? (
            <div className="mt-6 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 text-[#14532D]">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Prayer Request Received</p>
                  <p className="mt-1 text-sm">{submittedMsg}</p>
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#141518] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2A2D34]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <p className="text-sm text-[#525660]">
                Our pastors and prayer team would be honoured to stand in faith with you.
              </p>

              <div>
                <label
                  htmlFor={nameId}
                  className="mb-1.5 block text-sm font-semibold text-[#141518]"
                >
                  Your Name <span className="font-normal text-[#525660]">(optional)</span>
                </label>
                <input
                  id={nameId}
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Leave blank to stay anonymous"
                  className="glm-input"
                />
              </div>

              <div>
                <label
                  htmlFor={phoneId}
                  className="mb-1.5 block text-sm font-semibold text-[#141518]"
                >
                  Phone Number <span className="font-normal text-[#525660]">(optional)</span>
                </label>
                <input
                  id={phoneId}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="If you would like a pastor to call"
                  className="glm-input"
                />
              </div>

              <div>
                <label
                  htmlFor={textId}
                  className="mb-1.5 block text-sm font-semibold text-[#141518]"
                >
                  How can we pray for you? <span className="text-[#E60000]">*</span>
                </label>
                <textarea
                  id={textId}
                  name="requestText"
                  required
                  minLength={5}
                  maxLength={1500}
                  value={requestText}
                  onChange={(e) => {
                    setRequestText(e.target.value);
                    if (error) setError("");
                  }}
                  aria-invalid={error ? "true" : "false"}
                  aria-describedby={error ? textErrorId : undefined}
                  placeholder="Share your prayer need..."
                  className="glm-textarea"
                  autoFocus
                />
                {error && (
                  <p id={textErrorId} role="alert" className="mt-1.5 text-sm font-medium text-[#B91C1C]">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex items-start gap-3 pt-1">
                <input
                  id={confidentialId}
                  type="checkbox"
                  checked={isConfidential}
                  onChange={(e) => setIsConfidential(e.target.checked)}
                  className="mt-1 h-5 w-5 rounded border-[#9CA1AD] accent-[#E60000]"
                />
                <label htmlFor={confidentialId} className="text-sm text-[#525660]">
                  Keep this prayer request confidential within the pastoral care team
                </label>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D8DBE2] px-5 py-3 text-sm font-semibold text-[#141518] hover:bg-[#F7F7F8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#E60000] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C40000] disabled:opacity-60"
                >
                  {submitting ? "Sending..." : "Send Prayer Request"}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}


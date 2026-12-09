"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MessageCircle, Phone, Trash2, X } from "lucide-react";
import type { AdminVisitorRecord } from "@/components/admin/types";
import { formatWhatsAppUrl } from "@/components/WhatsAppButton";
import { FOLLOW_UP_STATUSES, type FollowUpStatus } from "@/lib/constants";

export function VisitorProfileDialog({
  visitor,
  ministryName,
  onClose,
  onUpdated,
  onDeleted,
}: {
  visitor: AdminVisitorRecord | null;
  ministryName: string;
  onClose: () => void;
  onUpdated: (updated: AdminVisitorRecord) => void;
  onDeleted: (id: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const statusId = useId();
  const notesId = useId();

  const [status, setStatus] = useState<FollowUpStatus>("New");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (visitor) {
      setStatus(visitor.followUpStatus);
      setNotes(visitor.notes || "");
      setConfirmDelete(false);
      setError("");
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [visitor]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);

    let cleanupFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [onClose]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!visitor) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/visitors/${visitor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ followUpStatus: status, notes }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to update visitor.");
        return;
      }
      onUpdated(json.visitor);
      dialogRef.current?.close();
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!visitor) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/visitors/${visitor.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onDeleted(visitor.id);
        dialogRef.current?.close();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="glm-dialog"
    >
      {visitor && (
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex rounded-full bg-[#FFF2F2] px-2.5 py-0.5 text-xs font-semibold text-[#B30000]">
                {visitor.isFirstTime ? "First-Time Visitor" : "Returning Guest"}
              </span>
              <h1 id={titleId} className="mt-2 text-2xl font-bold text-[#141518]">
                {visitor.fullName}
              </h1>
              <p className="mt-0.5 text-xs text-[#525660]">
                Registered{" "}
                {visitor.createdAt
                  ? new Date(visitor.createdAt).toLocaleString()
                  : "Recently"}{" "}
                · Visits: {visitor.visitCount}
              </p>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close visitor profile"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#525660] hover:bg-[#F2F3F5]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-[#E4E5E9] bg-[#F7F7F8] p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                Phone
              </dt>
              <dd className="mt-0.5 font-semibold text-[#141518]">{visitor.phone}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                Email
              </dt>
              <dd className="mt-0.5 font-medium text-[#141518] break-all">
                {visitor.email || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                Residential Area
              </dt>
              <dd className="mt-0.5 font-medium text-[#141518]">
                {visitor.residentialArea || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                Student / Occupation
              </dt>
              <dd className="mt-0.5 font-medium text-[#141518]">
                {visitor.occupationType || visitor.occupationDetail
                  ? [visitor.occupationType, visitor.occupationDetail]
                      .filter(Boolean)
                      .join(" · ")
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                How Heard About GLM
              </dt>
              <dd className="mt-0.5 font-medium text-[#141518]">
                {visitor.heardAboutUs || "—"}
              </dd>
            </div>
          </dl>

          {/* Direct Contact Actions */}
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href={`tel:${visitor.phone.replace(/\s+/g, "")}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D8DBE2] px-4 py-2 text-xs font-semibold text-[#141518] hover:bg-[#F7F7F8]"
            >
              <Phone className="h-3.5 w-3.5 text-[#E60000]" aria-hidden="true" />
              <span>Call</span>
            </a>
            <a
              href={formatWhatsAppUrl(
                visitor.phone,
                `Hello ${visitor.fullName.split(" ")[0]}, thank you for worshipping with us at ${ministryName}! We're so glad you came.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#166534]/25 bg-[#F0FDF4] px-4 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#DCFCE7]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp Welcome</span>
            </a>
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor={statusId}
                className="mb-1.5 block text-sm font-semibold text-[#141518]"
              >
                Follow-Up Status
              </label>
              <select
                id={statusId}
                value={status}
                onChange={(e) => setStatus(e.target.value as FollowUpStatus)}
                className="glm-select"
              >
                {FOLLOW_UP_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={notesId}
                className="mb-1.5 block text-sm font-semibold text-[#141518]"
              >
                Pastoral Follow-Up Notes
              </label>
              <textarea
                id={notesId}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add call notes, ministry interests, or prayer follow-ups..."
                className="glm-textarea"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium text-[#B91C1C]">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E5E9] pt-4">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete Record</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    className="inline-flex min-h-10 items-center rounded-lg bg-[#B91C1C] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="inline-flex min-h-10 items-center rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#525660]"
                  >
                    Keep
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#D8DBE2] px-4 py-2 text-sm font-semibold text-[#141518] hover:bg-[#F7F7F8]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-11 items-center rounded-xl bg-[#E60000] px-5 py-2 text-sm font-semibold text-white hover:bg-[#C40000] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}

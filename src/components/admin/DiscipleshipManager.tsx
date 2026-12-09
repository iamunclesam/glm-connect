"use client";

import { useState } from "react";
import { Check, Trash2, UserCheck, X } from "lucide-react";
import type { DiscipleshipStatus } from "@/lib/constants";

export interface AdminDiscipleshipMember {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  status: DiscipleshipStatus;
  approvedBy: string;
  approvedAt: string | null;
  createdAt: string | null;
}

const BADGE_STYLE: Record<DiscipleshipStatus, string> = {
  pending: "bg-[#FEF9C3] text-[#854D0E] border-[#FDE047]",
  approved: "bg-[#F0FDF4] text-[#14532D] border-[#BBF7D0]",
  rejected: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
};

export function DiscipleshipManager({
  members,
  onMembersChange,
}: {
  members: AdminDiscipleshipMember[];
  onMembersChange: (next: AdminDiscipleshipMember[]) => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateStatus(id: string, status: DiscipleshipStatus) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/discipleship/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (res.ok && json.member) {
        onMembersChange(members.map((m) => (m.id === id ? json.member : m)));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function deleteMember(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/discipleship/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onMembersChange(members.filter((m) => m.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  const pending = members.filter((m) => m.status === "pending");
  const others = members.filter((m) => m.status !== "pending");

  return (
    <div className="space-y-6">
      {/* Pending Approvals */}
      <section className="rounded-2xl border border-[#E4E5E9] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#141518]">
              Pending Discipleship Unit Approvals ({pending.length})
            </h2>
            <p className="text-xs text-[#525660]">
              Members must be approved here before they can sign in and view the QR code.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF2F2] px-3 py-1 text-xs font-semibold text-[#B30000]">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>QR Portal Access Control</span>
          </span>
        </div>

        {pending.length === 0 ? (
          <p className="mt-5 text-sm text-[#525660]">
            No pending Discipleship Unit signup requests right now.
          </p>
        ) : (
          <ul className="mt-5 space-y-3">
            {pending.map((member) => (
              <li
                key={member.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#FDE047] bg-[#FEFCE8] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-[#141518]">{member.fullName}</p>
                  <p className="text-xs text-[#525660]">
                    {member.email}
                    {member.phone ? ` · ${member.phone}` : ""}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#525660]">
                    Requested{" "}
                    {member.createdAt
                      ? new Date(member.createdAt).toLocaleString()
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === member.id}
                    onClick={() => updateStatus(member.id, "approved")}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D] disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === member.id}
                    onClick={() => updateStatus(member.id, "rejected")}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#FECACA] bg-white px-4 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-60"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reject</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Approved & Rejected Directory */}
      <section className="rounded-2xl border border-[#E4E5E9] bg-white p-6">
        <h2 className="text-lg font-bold text-[#141518]">
          All Discipleship Unit Members ({others.length})
        </h2>

        {others.length === 0 ? (
          <p className="mt-4 text-sm text-[#525660]">
            No approved or rejected members yet.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {others.map((member) => (
              <li
                key={member.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#E4E5E9] bg-[#FAFAFB] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[#141518]">{member.fullName}</p>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        BADGE_STYLE[member.status]
                      }`}
                    >
                      {member.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#525660]">
                    {member.email}
                    {member.phone ? ` · ${member.phone}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {member.status !== "approved" ? (
                    <button
                      type="button"
                      disabled={busyId === member.id}
                      onClick={() => updateStatus(member.id, "approved")}
                      className="inline-flex min-h-9 items-center rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1.5 text-xs font-semibold text-[#14532D]"
                    >
                      Approve
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === member.id}
                      onClick={() => updateStatus(member.id, "rejected")}
                      className="inline-flex min-h-9 items-center rounded-lg border border-[#D8DBE2] bg-white px-3 py-1.5 text-xs font-semibold text-[#525660] hover:text-[#141518]"
                    >
                      Revoke Access
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busyId === member.id}
                    onClick={() => deleteMember(member.id)}
                    aria-label={`Delete ${member.fullName}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-white"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}


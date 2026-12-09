"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  LogOut,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/auth";
import type {
  PublicAnnouncement,
  PublicChurchSettings,
  PublicEventItem,
} from "@/lib/church-data";
import {
  FOLLOW_UP_STATUSES,
  PRAYER_STATUSES,
  type FollowUpStatus,
  type PrayerStatus,
} from "@/lib/constants";
import type { ActiveQrState } from "@/lib/qr-state";
import { GlmLogo } from "@/components/GlmLogo";
import { QrStudio } from "@/components/QrStudio";
import { AnalyticsChart } from "@/components/admin/AnalyticsChart";
import { ContentManager } from "@/components/admin/ContentManager";
import {
  DiscipleshipManager,
  type AdminDiscipleshipMember,
} from "@/components/admin/DiscipleshipManager";
import { VisitorProfileDialog } from "@/components/admin/VisitorProfileDialog";
import type {
  AdminPrayerRecord,
  AdminVisitorRecord,
  AnalyticsOverview,
  DailySeriesPoint,
} from "@/components/admin/types";

type AdminTab = "visitors" | "prayers" | "discipleship" | "content" | "qr";

const STATUS_BADGE: Record<FollowUpStatus, string> = {
  New: "bg-[#FFF2F2] text-[#B30000] border-[#F5C2C2]",
  Contacted: "bg-[#FEF9C3] text-[#854D0E] border-[#FDE047]",
  Connected: "bg-[#F0FDF4] text-[#14532D] border-[#BBF7D0]",
};

export function AdminDashboardClient({
  admin,
  siteUrl,
  initialVisitors,
  initialOverview,
  initialSeries,
  initialPrayers,
  initialDiscipleshipMembers,
  initialQr,
  initialSettings,
  initialEvents,
  initialAnnouncements,
}: {
  admin: AdminSessionPayload;
  siteUrl: string;
  initialVisitors: AdminVisitorRecord[];
  initialOverview: AnalyticsOverview;
  initialSeries: DailySeriesPoint[];
  initialPrayers: AdminPrayerRecord[];
  initialDiscipleshipMembers: AdminDiscipleshipMember[];
  initialQr: ActiveQrState | null;
  initialSettings: PublicChurchSettings;
  initialEvents: PublicEventItem[];
  initialAnnouncements: PublicAnnouncement[];
}) {
  const router = useRouter();
  const tableCaptionId = useId();
  const searchInputId = useId();
  const statusFilterId = useId();
  const typeFilterId = useId();

  const [activeTab, setActiveTab] = useState<AdminTab>("visitors");
  const [visitors, setVisitors] = useState<AdminVisitorRecord[]>(initialVisitors);
  const [overview, setOverview] = useState<AnalyticsOverview>(initialOverview);
  const [series, setSeries] = useState<DailySeriesPoint[]>(initialSeries);
  const [prayers, setPrayers] = useState<AdminPrayerRecord[]>(initialPrayers);
  const [discipleshipMembers, setDiscipleshipMembers] = useState<
    AdminDiscipleshipMember[]
  >(initialDiscipleshipMembers);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [firstTimeFilter, setFirstTimeFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loadingList, setLoadingList] = useState(false);

  const [selectedVisitor, setSelectedVisitor] = useState<AdminVisitorRecord | null>(
    null
  );

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (firstTimeFilter !== "all") params.set("firstTime", firstTimeFilter);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    return params.toString();
  }, [query, statusFilter, firstTimeFilter, fromDate, toDate]);

  const refreshVisitors = useCallback(async () => {
    setLoadingList(true);
    try {
      const qs = buildQueryString();
      const res = await fetch(`/api/admin/visitors${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = await res.json();
      setVisitors(json.visitors);
      setOverview(json.analytics.overview);
      setSeries(json.analytics.series);
    } finally {
      setLoadingList(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshVisitors();
    }, 220);
    return () => clearTimeout(timer);
  }, [refreshVisitors]);

  async function handleQuickStatus(visitor: AdminVisitorRecord, status: FollowUpStatus) {
    const res = await fetch(`/api/admin/visitors/${visitor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ followUpStatus: status }),
    });
    if (res.ok) {
      await refreshVisitors();
    }
  }

  async function handlePrayerStatus(prayerId: string, status: PrayerStatus) {
    const res = await fetch(`/api/admin/prayers/${prayerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (res.ok && json.prayer) {
      setPrayers((prev) => prev.map((p) => (p.id === prayerId ? json.prayer : p)));
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const exportUrl = `/api/admin/visitors/export${
    buildQueryString() ? `?${buildQueryString()}` : ""
  }`;

  const recentVisitors = visitors.slice(0, 4);
  const pendingDiscipleshipCount = discipleshipMembers.filter(
    (m) => m.status === "pending"
  ).length;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F7F8]">
      <header className="no-print sticky top-0 z-30 border-b border-[#E4E5E9] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <GlmLogo subtitle="Admin Workspace" />
            </Link>
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#E4E5E9] px-3 py-1 text-xs font-semibold text-[#525660] hover:text-[#141518]"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link
              href="/discipleship/login"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#E4E5E9] px-3 py-1 text-xs font-semibold text-[#525660] hover:text-[#141518]"
            >
              <span>Discipleship QR Portal</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-[#525660] sm:inline">
              Signed in as <strong className="text-[#141518]">{admin.name}</strong>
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

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto pb-2">
            {(
              [
                ["visitors", "Visitors & Analytics"],
                ["prayers", `Prayer Requests (${prayers.length})`],
                [
                  "discipleship",
                  pendingDiscipleshipCount > 0
                    ? `Discipleship Unit (${pendingDiscipleshipCount} pending)`
                    : "Discipleship Unit",
                ],
                ["content", "Church Content & Events"],
                ["qr", "QR Code Studio"],
              ] as [AdminTab, string][]
            ).map(([tabKey, tabLabel]) => (
              <button
                key={tabKey}
                type="button"
                aria-current={activeTab === tabKey ? "page" : undefined}
                onClick={() => setActiveTab(tabKey)}
                className={`min-h-10 shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  activeTab === tabKey
                    ? "bg-[#E60000] text-white"
                    : "text-[#525660] hover:bg-[#F7F7F8] hover:text-[#141518]"
                }`}
              >
                {tabLabel}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <h1 className="visually-hidden">GLM Connect Administration Dashboard</h1>

        {activeTab === "visitors" && (
          <div className="space-y-6">
            {/* Overview KPI Cards */}
            <section
              aria-label="Visitor summary metrics"
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
            >
              <div className="rounded-2xl border border-[#E4E5E9] bg-white p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                  First-Time Visitors
                </p>
                <p className="mt-2 text-3xl font-bold text-[#E60000]">
                  {overview.totalFirstTimers}
                </p>
                <p className="mt-1 text-xs text-[#525660]">
                  of {overview.totalVisitors} total guests
                </p>
              </div>

              <div className="rounded-2xl border border-[#E4E5E9] bg-white p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                  Awaiting Contact
                </p>
                <p className="mt-2 text-3xl font-bold text-[#141518]">
                  {overview.newCount}
                </p>
                <p className="mt-1 text-xs text-[#B30000]">Status: New</p>
              </div>

              <div className="rounded-2xl border border-[#E4E5E9] bg-white p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                  Contacted
                </p>
                <p className="mt-2 text-3xl font-bold text-[#141518]">
                  {overview.contactedCount}
                </p>
                <p className="mt-1 text-xs text-[#525660]">Follow-up sent</p>
              </div>

              <div className="rounded-2xl border border-[#E4E5E9] bg-white p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                  Connected
                </p>
                <p className="mt-2 text-3xl font-bold text-[#166534]">
                  {overview.connectedCount}
                </p>
                <p className="mt-1 text-xs text-[#525660]">Integrated in GLM</p>
              </div>

              <div className="col-span-2 rounded-2xl border border-[#E4E5E9] bg-white p-4 sm:col-span-1 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#525660]">
                  This Week
                </p>
                <p className="mt-2 text-3xl font-bold text-[#141518]">
                  {overview.thisWeekCount}
                </p>
                <p className="mt-1 text-xs text-[#525660]">
                  {overview.todayCount} registered today
                </p>
              </div>
            </section>

            {/* Analytics + Recent Registrations */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <AnalyticsChart series={series} />
              </div>

              <section className="rounded-2xl border border-[#E4E5E9] bg-white p-5 sm:p-6 lg:col-span-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#141518]">
                    Recent Registrations
                  </h2>
                  <Users className="h-4 w-4 text-[#E60000]" aria-hidden="true" />
                </div>

                {recentVisitors.length === 0 ? (
                  <p className="mt-4 text-sm text-[#525660]">
                    No visitor registrations yet. Real check-ins will appear here as
                    visitors scan and submit.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {recentVisitors.map((v) => (
                      <li
                        key={v.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#F0F1F3] bg-[#FAFAFB] p-3"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedVisitor(v)}
                          className="min-w-0 text-left"
                        >
                          <p className="truncate text-sm font-bold text-[#141518] hover:text-[#B30000]">
                            {v.fullName}
                          </p>
                          <p className="truncate text-xs text-[#525660]">
                            {[v.occupationType, v.occupationDetail, v.residentialArea]
                              .filter(Boolean)
                              .join(" · ") || v.phone}
                          </p>
                        </button>
                        {v.followUpStatus === "New" ? (
                          <button
                            type="button"
                            onClick={() => handleQuickStatus(v, "Contacted")}
                            className="shrink-0 rounded-lg bg-[#E60000] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#C40000]"
                          >
                            Mark Contacted
                          </button>
                        ) : (
                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              STATUS_BADGE[v.followUpStatus]
                            }`}
                          >
                            {v.followUpStatus}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Search, Filter & Export Toolbar */}
            <section className="rounded-2xl border border-[#E4E5E9] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 id={tableCaptionId} className="text-lg font-bold text-[#141518]">
                    Visitor Directory
                  </h2>
                  <p className="text-xs text-[#525660]">
                    {loadingList
                      ? "Refreshing directory..."
                      : `Showing ${visitors.length} visitor record${
                          visitors.length === 1 ? "" : "s"
                        }`}
                  </p>
                </div>

                <a
                  href={exportUrl}
                  download
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#141518] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2D34]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Export CSV</span>
                </a>
              </div>

              <search>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    refreshVisitors();
                  }}
                  className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12"
                >
                  <div className="relative lg:col-span-4">
                    <label htmlFor={searchInputId} className="visually-hidden">
                      Search visitors by name, phone, email, area, or occupation
                    </label>
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525660]"
                      aria-hidden="true"
                    />
                    <input
                      id={searchInputId}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search name, phone, area, occupation..."
                      className="glm-input pl-10"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <label htmlFor={statusFilterId} className="visually-hidden">
                      Filter by follow-up status
                    </label>
                    <select
                      id={statusFilterId}
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="glm-select"
                    >
                      <option value="All">All Statuses</option>
                      {FOLLOW_UP_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <label htmlFor={typeFilterId} className="visually-hidden">
                      Filter by visitor type
                    </label>
                    <select
                      id={typeFilterId}
                      value={firstTimeFilter}
                      onChange={(e) => setFirstTimeFilter(e.target.value)}
                      className="glm-select"
                    >
                      <option value="all">All Visitors</option>
                      <option value="true">First-Timers Only</option>
                      <option value="false">Returning Guests</option>
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <input
                      type="date"
                      aria-label="Filter from date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="glm-input"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <input
                      type="date"
                      aria-label="Filter to date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="glm-input"
                    />
                  </div>
                </form>
              </search>

              {/* Responsive Table */}
              <div
                tabIndex={0}
                role="region"
                aria-labelledby={tableCaptionId}
                className="table-wrapper"
              >
                <table className="glm-table">
                  <caption className="visually-hidden">
                    Registered church visitors and follow-up statuses
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Visitor</th>
                      <th scope="col">Contact</th>
                      <th scope="col">Student / Occupation</th>
                      <th scope="col">Visit Type</th>
                      <th scope="col">Registered</th>
                      <th scope="col">Status</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visitors.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-10 text-center text-sm text-[#525660]"
                        >
                          No visitors recorded yet.
                        </td>
                      </tr>
                    ) : (
                      visitors.map((v) => (
                        <tr key={v.id}>
                          <th scope="row" className="font-semibold text-[#141518]">
                            <div>
                              <button
                                type="button"
                                onClick={() => setSelectedVisitor(v)}
                                className="text-left font-bold text-[#141518] hover:text-[#B30000] hover:underline"
                              >
                                {v.fullName}
                              </button>
                              {v.residentialArea && (
                                <p className="text-xs font-normal text-[#525660]">
                                  {v.residentialArea}
                                </p>
                              )}
                            </div>
                          </th>

                          <td data-label="Contact">
                            <div className="text-right sm:text-left">
                              <p className="font-medium text-[#141518]">{v.phone}</p>
                              {v.email && (
                                <p className="text-xs text-[#525660]">{v.email}</p>
                              )}
                            </div>
                          </td>

                          <td data-label="Student / Occupation">
                            <div className="text-right sm:text-left">
                              {v.occupationType || v.occupationDetail ? (
                                <>
                                  {v.occupationType && (
                                    <p className="text-xs font-semibold text-[#141518]">
                                      {v.occupationType}
                                    </p>
                                  )}
                                  {v.occupationDetail && (
                                    <p className="text-xs text-[#525660]">
                                      {v.occupationDetail}
                                    </p>
                                  )}
                                </>
                              ) : (
                                <span className="text-xs text-[#525660]">—</span>
                              )}
                            </div>
                          </td>

                          <td data-label="Visit Type">
                            <span className="inline-flex rounded-full bg-[#F7F7F8] px-2.5 py-0.5 text-xs font-semibold text-[#141518]">
                              {v.isFirstTime ? "First-Timer" : "Returning"}
                            </span>
                          </td>

                          <td data-label="Registered" className="text-xs text-[#525660]">
                            {v.createdAt
                              ? new Date(v.createdAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "—"}
                          </td>

                          <td data-label="Status">
                            <select
                              aria-label={`Follow-up status for ${v.fullName}`}
                              value={v.followUpStatus}
                              onChange={(e) =>
                                handleQuickStatus(v, e.target.value as FollowUpStatus)
                              }
                              className={`min-h-9 rounded-full border px-3 py-1 text-xs font-semibold ${
                                STATUS_BADGE[v.followUpStatus]
                              }`}
                            >
                              {FOLLOW_UP_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td data-label="Actions">
                            <div className="flex items-center gap-2">
                              {v.followUpStatus === "New" && (
                                <button
                                  type="button"
                                  onClick={() => handleQuickStatus(v, "Contacted")}
                                  className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[#FFF2F2] px-2.5 py-1 text-xs font-semibold text-[#B30000] hover:bg-[#FEE2E2]"
                                >
                                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Contacted</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedVisitor(v)}
                                className="inline-flex min-h-9 items-center rounded-lg border border-[#D8DBE2] px-3 py-1 text-xs font-semibold text-[#141518] hover:bg-[#F7F7F8]"
                              >
                                Profile
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {activeTab === "prayers" && (
          <section className="rounded-2xl border border-[#E4E5E9] bg-white p-6">
            <h2 className="text-lg font-bold text-[#141518]">
              Submitted Prayer Requests
            </h2>
            <p className="mt-1 text-xs text-[#525660]">
              Confidential pastoral care requests submitted through GLM Connect.
            </p>

            {prayers.length === 0 ? (
              <p className="mt-6 text-sm text-[#525660]">
                No prayer requests have been submitted yet.
              </p>
            ) : (
              <ul className="mt-5 space-y-4">
                {prayers.map((prayer) => (
                  <li
                    key={prayer.id}
                    className="rounded-2xl border border-[#E4E5E9] bg-[#FAFAFB] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#141518]">
                          {prayer.name}
                          {prayer.isConfidential && (
                            <span className="ml-2 rounded-full bg-[#FFF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#B30000]">
                              Confidential
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#525660]">
                          {prayer.phone || "No phone"} ·{" "}
                          {prayer.createdAt
                            ? new Date(prayer.createdAt).toLocaleString()
                            : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {PRAYER_STATUSES.map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handlePrayerStatus(prayer.id, st)}
                            className={`inline-flex min-h-9 items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                              prayer.status === st
                                ? "border-[#E60000] bg-[#E60000] text-white"
                                : "border-[#D8DBE2] bg-white text-[#525660] hover:text-[#141518]"
                            }`}
                          >
                            {prayer.status === st && (
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>{st}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#141518]">
                      {prayer.requestText}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {activeTab === "discipleship" && (
          <DiscipleshipManager
            members={discipleshipMembers}
            onMembersChange={setDiscipleshipMembers}
          />
        )}

        {activeTab === "content" && (
          <ContentManager
            initialSettings={initialSettings}
            initialEvents={initialEvents}
            initialAnnouncements={initialAnnouncements}
          />
        )}

        {activeTab === "qr" && (
          <QrStudio
            defaultUrl={siteUrl}
            ministryName={initialSettings.ministryName}
            initialQr={initialQr}
          />
        )}
      </main>

      <VisitorProfileDialog
        visitor={selectedVisitor}
        ministryName={initialSettings.ministryName}
        onClose={() => setSelectedVisitor(null)}
        onUpdated={() => refreshVisitors()}
        onDeleted={() => refreshVisitors()}
      />
    </div>
  );
}

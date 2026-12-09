"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type {
  PublicAnnouncement,
  PublicChurchSettings,
  PublicEventItem,
  ServiceTimeItem,
} from "@/lib/church-data";

export function ContentManager({
  initialSettings,
  initialEvents,
  initialAnnouncements,
}: {
  initialSettings: PublicChurchSettings;
  initialEvents: PublicEventItem[];
  initialAnnouncements: PublicAnnouncement[];
}) {
  const [settings, setSettings] = useState<PublicChurchSettings>(initialSettings);
  const [events, setEvents] = useState<PublicEventItem[]>(initialEvents);
  const [announcements, setAnnouncements] =
    useState<PublicAnnouncement[]>(initialAnnouncements);

  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState("");

  // New event form state
  const [evTitle, setEvTitle] = useState("");
  const [evCategory, setEvCategory] = useState("Programme");
  const [evDate, setEvDate] = useState("");
  const [evTime, setEvTime] = useState("");
  const [evLocation, setEvLocation] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [creatingEvent, setCreatingEvent] = useState(false);

  // New announcement form state
  const [annTitle, setAnnTitle] = useState("");
  const [annBadge, setAnnBadge] = useState("Announcement");
  const [annMessage, setAnnMessage] = useState("");
  const [creatingAnn, setCreatingAnn] = useState(false);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsNotice("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok) {
        setSettingsNotice(json.error || "Failed to save church settings.");
        return;
      }
      setSettingsNotice("Church information & service times saved.");
    } catch {
      setSettingsNotice("Network error while saving settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  function updateService(idx: number, patch: Partial<ServiceTimeItem>) {
    setSettings((prev) => {
      const next = prev.serviceTimes.map((s, i) => {
        if (patch.isPrimary) {
          return i === idx ? { ...s, ...patch, isPrimary: true } : { ...s, isPrimary: false };
        }
        return i === idx ? { ...s, ...patch } : s;
      });
      return { ...prev, serviceTimes: next };
    });
  }

  function addServiceRow() {
    setSettings((prev) => ({
      ...prev,
      serviceTimes: [
        ...prev.serviceTimes,
        {
          day: "Sunday",
          name: "New Service",
          time: "11:00 AM",
          description: "",
          isPrimary: false,
        },
      ],
    }));
  }

  function removeServiceRow(idx: number) {
    setSettings((prev) => ({
      ...prev,
      serviceTimes: prev.serviceTimes.filter((_, i) => i !== idx),
    }));
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    setCreatingEvent(true);
    try {
      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: evTitle,
          category: evCategory,
          dateLabel: evDate,
          timeLabel: evTime,
          location: evLocation,
          description: evDesc,
          isActive: true,
        }),
      });
      const json = await res.json();
      if (res.ok && json.event) {
        setEvents((prev) => [json.event, ...prev]);
        setEvTitle("");
        setEvDate("");
        setEvTime("");
        setEvLocation("");
        setEvDesc("");
      }
    } finally {
      setCreatingEvent(false);
    }
  }

  async function toggleEventActive(ev: PublicEventItem) {
    const res = await fetch(`/api/admin/events/${ev.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !ev.isActive }),
    });
    const json = await res.json();
    if (res.ok && json.event) {
      setEvents((prev) => prev.map((x) => (x.id === ev.id ? json.event : x)));
    }
  }

  async function deleteEvent(id: string) {
    const res = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
    if (res.ok) setEvents((prev) => prev.filter((x) => x.id !== id));
  }

  async function handleCreateAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setCreatingAnn(true);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: annTitle,
          badge: annBadge,
          message: annMessage,
          isActive: true,
          priority: 10,
        }),
      });
      const json = await res.json();
      if (res.ok && json.announcement) {
        setAnnouncements((prev) => [json.announcement, ...prev]);
        setAnnTitle("");
        setAnnMessage("");
      }
    } finally {
      setCreatingAnn(false);
    }
  }

  async function toggleAnnouncementActive(ann: PublicAnnouncement) {
    const res = await fetch(`/api/admin/announcements/${ann.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !ann.isActive }),
    });
    const json = await res.json();
    if (res.ok && json.announcement) {
      setAnnouncements((prev) =>
        prev.map((x) => (x.id === ann.id ? json.announcement : x))
      );
    }
  }

  async function deleteAnnouncement(id: string) {
    const res = await fetch(`/api/admin/announcements/${id}`, { method: "DELETE" });
    if (res.ok) setAnnouncements((prev) => prev.filter((x) => x.id !== id));
  }

  return (
    <div className="space-y-8">
      {/* Church Info & Service Times Form */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl border border-[#E4E5E9] bg-white p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E5E9] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#141518]">
              Church Profile &amp; Service Times
            </h2>
            <p className="text-xs text-[#525660]">
              Updates reflect immediately on the public Welcome and Church Info pages.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#E60000] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C40000] disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{savingSettings ? "Saving..." : "Save Church Info"}</span>
          </button>
        </div>

        {settingsNotice && (
          <p
            role="status"
            className="rounded-xl border border-[#E4E5E9] bg-[#F7F7F8] px-4 py-2.5 text-sm font-medium text-[#141518]"
          >
            {settingsNotice}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#525660]">
              Welcome Headline
            </label>
            <input
              type="text"
              required
              value={settings.welcomeHeadline}
              onChange={(e) =>
                setSettings({ ...settings, welcomeHeadline: e.target.value })
              }
              className="glm-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#525660]">
              Lead Pastor Name
            </label>
            <input
              type="text"
              required
              value={settings.pastorName}
              onChange={(e) => setSettings({ ...settings, pastorName: e.target.value })}
              className="glm-input"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#525660]">
              Welcome Message
            </label>
            <textarea
              required
              value={settings.welcomeMessage}
              onChange={(e) =>
                setSettings({ ...settings, welcomeMessage: e.target.value })
              }
              className="glm-textarea"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#525660]">
              About GLM
            </label>
            <textarea
              required
              value={settings.aboutText}
              onChange={(e) => setSettings({ ...settings, aboutText: e.target.value })}
              className="glm-textarea"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#525660]">
              Vision Statement
            </label>
            <textarea
              required
              value={settings.visionStatement}
              onChange={(e) =>
                setSettings({ ...settings, visionStatement: e.target.value })
              }
              className="glm-textarea"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#525660]">
              Mission Statement
            </label>
            <textarea
              required
              value={settings.missionStatement}
              onChange={(e) =>
                setSettings({ ...settings, missionStatement: e.target.value })
              }
              className="glm-textarea"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#525660]">
              Church Address
            </label>
            <input
              type="text"
              required
              value={settings.addressLine}
              onChange={(e) => setSettings({ ...settings, addressLine: e.target.value })}
              className="glm-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#525660]">
              WhatsApp Number
            </label>
            <input
              type="text"
              required
              value={settings.whatsappNumber}
              onChange={(e) =>
                setSettings({ ...settings, whatsappNumber: e.target.value })
              }
              className="glm-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#525660]">
              Contact Email
            </label>
            <input
              type="email"
              required
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="glm-input"
            />
          </div>
        </div>

        {/* Service Times Editor */}
        <div className="border-t border-[#E4E5E9] pt-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#141518]">Service Days &amp; Times</h3>
            <button
              type="button"
              onClick={addServiceRow}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#D8DBE2] px-3 py-1.5 text-xs font-semibold hover:bg-[#F7F7F8]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Service</span>
            </button>
          </div>

          <div className="space-y-3">
            {settings.serviceTimes.map((svc, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-xl border border-[#E4E5E9] bg-[#F7F7F8] p-4 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-2">
                  <input
                    aria-label="Service day"
                    value={svc.day}
                    onChange={(e) => updateService(idx, { day: e.target.value })}
                    className="glm-input"
                  />
                </div>
                <div className="sm:col-span-4">
                  <input
                    aria-label="Service name"
                    value={svc.name}
                    onChange={(e) => updateService(idx, { name: e.target.value })}
                    className="glm-input"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    aria-label="Service time"
                    value={svc.time}
                    onChange={(e) => updateService(idx, { time: e.target.value })}
                    className="glm-input"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 sm:col-span-3">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141518]">
                    <input
                      type="radio"
                      name="primaryService"
                      checked={svc.isPrimary}
                      onChange={() => updateService(idx, { isPrimary: true })}
                      className="accent-[#E60000]"
                    />
                    <span>Primary</span>
                  </label>
                  {settings.serviceTimes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeServiceRow(idx)}
                      aria-label={`Remove ${svc.name}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-white"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* Events & Programmes Manager */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E4E5E9] bg-white p-6">
          <h2 className="text-lg font-bold text-[#141518]">
            Upcoming Events &amp; Programmes
          </h2>
          <form onSubmit={handleCreateEvent} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Event title"
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                className="glm-input"
              />
              <input
                type="text"
                placeholder="Category (e.g. First Timers)"
                value={evCategory}
                onChange={(e) => setEvCategory(e.target.value)}
                className="glm-input"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Date (e.g. This Sunday)"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="glm-input"
              />
              <input
                type="text"
                required
                placeholder="Time (e.g. 11:30 AM)"
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                className="glm-input"
              />
              <input
                type="text"
                required
                placeholder="Location"
                value={evLocation}
                onChange={(e) => setEvLocation(e.target.value)}
                className="glm-input"
              />
            </div>
            <textarea
              required
              placeholder="Short description..."
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              className="glm-textarea"
            />
            <button
              type="submit"
              disabled={creatingEvent}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#141518] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2A2D34]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{creatingEvent ? "Adding..." : "Add Event"}</span>
            </button>
          </form>

          <ul className="mt-5 space-y-2.5">
            {events.map((ev) => (
              <li
                key={ev.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E4E5E9] bg-[#F7F7F8] p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-[#141518]">{ev.title}</p>
                  <p className="text-xs text-[#525660]">
                    {ev.dateLabel} · {ev.timeLabel} · {ev.location}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleEventActive(ev)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      ev.isActive
                        ? "bg-[#DCFCE7] text-[#14532D]"
                        : "bg-[#E4E5E9] text-[#525660]"
                    }`}
                  >
                    {ev.isActive ? "Visible" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteEvent(ev.id)}
                    aria-label={`Delete ${ev.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-white"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Announcements Manager */}
        <section className="rounded-2xl border border-[#E4E5E9] bg-white p-6">
          <h2 className="text-lg font-bold text-[#141518]">Church Announcements</h2>
          <form onSubmit={handleCreateAnnouncement} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  required
                  placeholder="Announcement headline"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="glm-input"
                />
              </div>
              <input
                type="text"
                placeholder="Badge"
                value={annBadge}
                onChange={(e) => setAnnBadge(e.target.value)}
                className="glm-input"
              />
            </div>
            <textarea
              required
              placeholder="Announcement message..."
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
              className="glm-textarea"
            />
            <button
              type="submit"
              disabled={creatingAnn}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#141518] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2A2D34]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{creatingAnn ? "Posting..." : "Post Announcement"}</span>
            </button>
          </form>

          <ul className="mt-5 space-y-2.5">
            {announcements.map((ann) => (
              <li
                key={ann.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E4E5E9] bg-[#F7F7F8] p-3.5"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B30000]">
                    {ann.badge}
                  </span>
                  <p className="text-sm font-bold text-[#141518]">{ann.title}</p>
                  <p className="mt-0.5 text-xs text-[#525660]">{ann.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleAnnouncementActive(ann)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      ann.isActive
                        ? "bg-[#DCFCE7] text-[#14532D]"
                        : "bg-[#E4E5E9] text-[#525660]"
                    }`}
                  >
                    {ann.isActive ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAnnouncement(ann.id)}
                    aria-label={`Delete ${ann.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-white"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}


import { connectToDatabase } from "@/lib/db";
import { ensureSeeded, DEFAULT_CHURCH_SETTINGS } from "@/lib/seed";
import { Announcement } from "@/models/Announcement";
import { ChurchSettings } from "@/models/ChurchSettings";
import { EventItem } from "@/models/EventItem";

export interface ServiceTimeItem {
  day: string;
  name: string;
  time: string;
  description: string;
  isPrimary: boolean;
}

export interface MinistryItem {
  name: string;
  summary: string;
  schedule: string;
}

export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
}

export interface PublicChurchSettings {
  ministryName: string;
  shortName: string;
  welcomeHeadline: string;
  welcomeMessage: string;
  introSummary: string;
  aboutText: string;
  visionStatement: string;
  missionStatement: string;
  pastorName: string;
  pastorTitle: string;
  pastorBio: string;
  pastorPhotoUrl: string;
  addressLine: string;
  directionsNote: string;
  mapsUrl: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    youtube: string;
  };
  serviceTimes: ServiceTimeItem[];
  ministries: MinistryItem[];
  gallery: GalleryItem[];
}

export interface PublicEventItem {
  id: string;
  title: string;
  category: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  description: string;
  isFeatured: boolean;
  isActive: boolean;
}

export interface PublicAnnouncement {
  id: string;
  title: string;
  message: string;
  badge: string;
  isActive: boolean;
  priority: number;
}

export interface PublicChurchBundle {
  settings: PublicChurchSettings;
  events: PublicEventItem[];
  announcements: PublicAnnouncement[];
  nextService: ServiceTimeItem | null;
}

export function getNextServiceFromList(
  serviceTimes: ServiceTimeItem[]
): ServiceTimeItem | null {
  if (!serviceTimes.length) return null;
  return serviceTimes.find((s) => s.isPrimary) ?? serviceTimes[0] ?? null;
}

export async function getPublicChurchBundle(options?: {
  includeInactive?: boolean;
}): Promise<PublicChurchBundle> {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  let raw: typeof DEFAULT_CHURCH_SETTINGS;
  let eventDocs: any[] = [];
  let announcementDocs: any[] = [];

  try {
    await connectToDatabase();
    await ensureSeeded();

    const includeInactive = options?.includeInactive ?? false;
    const [settingsDoc, events, announcements] = await Promise.all([
      ChurchSettings.findOne({ key: "primary" }).lean(),
      EventItem.find(includeInactive ? {} : { isActive: true })
        .sort({ sortOrder: 1, createdAt: -1 })
        .lean(),
      Announcement.find(includeInactive ? {} : { isActive: true })
        .sort({ priority: -1, createdAt: -1 })
        .lean(),
    ]);

    raw = (settingsDoc ?? DEFAULT_CHURCH_SETTINGS) as typeof DEFAULT_CHURCH_SETTINGS;
    eventDocs = events as any[];
    announcementDocs = announcements as any[];
  } catch (error) {
    // The database is unreachable (missing MONGODB_URI, network failure, etc).
    // Public pages must still render: fall back to the built-in defaults so the
    // visitor registration flow keeps working instead of crashing the RSC render
    // (surfaced in production as React minified error #441).
    console.error(
      "[church-data] Falling back to default church settings because the database is unavailable:",
      error instanceof Error ? error.message : error
    );
    raw = DEFAULT_CHURCH_SETTINGS;
    eventDocs = [];
    announcementDocs = [];
  }
  const settings: PublicChurchSettings = {
    ministryName: raw.ministryName,
    shortName: raw.shortName,
    welcomeHeadline: raw.welcomeHeadline,
    welcomeMessage: raw.welcomeMessage,
    introSummary: raw.introSummary,
    aboutText: raw.aboutText,
    visionStatement: raw.visionStatement,
    missionStatement: raw.missionStatement,
    pastorName: raw.pastorName,
    pastorTitle: raw.pastorTitle,
    pastorBio: raw.pastorBio,
    pastorPhotoUrl: raw.pastorPhotoUrl || "/images/pastor-portrait.jpg",
    addressLine: raw.addressLine,
    directionsNote: raw.directionsNote || "",
    mapsUrl: raw.mapsUrl || "",
    phone: raw.phone,
    email: raw.email,
    whatsappNumber: raw.whatsappNumber,
    socialLinks: {
      instagram: raw.socialLinks?.instagram || "",
      facebook: raw.socialLinks?.facebook || "",
      youtube: raw.socialLinks?.youtube || "",
    },
    serviceTimes: (raw.serviceTimes ?? []).map((s) => ({
      day: s.day,
      name: s.name,
      time: s.time,
      description: s.description || "",
      isPrimary: Boolean(s.isPrimary),
    })),
    ministries: (raw.ministries ?? []).map((m) => ({
      name: m.name,
      summary: m.summary,
      schedule: m.schedule || "",
    })),
    gallery: (raw.gallery ?? []).map((g) => ({
      src: g.src,
      alt: g.alt,
      caption: g.caption,
    })),
  };

  const events: PublicEventItem[] = eventDocs.map((e) => ({
    id: String(e._id),
    title: e.title,
    category: e.category || "Programme",
    dateLabel: e.dateLabel,
    timeLabel: e.timeLabel,
    location: e.location,
    description: e.description,
    isFeatured: Boolean(e.isFeatured),
    isActive: Boolean(e.isActive),
  }));

  const announcements: PublicAnnouncement[] = announcementDocs.map((a) => ({
    id: String(a._id),
    title: a.title,
    message: a.message,
    badge: a.badge || "Announcement",
    isActive: Boolean(a.isActive),
    priority: Number(a.priority ?? 0),
  }));

  return {
    settings,
    events,
    announcements,
    nextService: getNextServiceFromList(settings.serviceTimes),
  };
}


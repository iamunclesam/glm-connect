import { z } from "zod";
import { FOLLOW_UP_STATUSES, PRAYER_STATUSES } from "@/lib/constants";

export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  return hasPlus ? `+${digits}` : digits;
}

export function normalizeEmail(raw?: string | null): string {
  return (raw ?? "").trim().toLowerCase();
}

export const visitorRegistrationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(120, "Full name must be 120 characters or fewer."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(40, "Phone number is too long.")
    .refine(
      (val) => val.replace(/\D/g, "").length >= 7,
      "Please enter a phone number with at least 7 digits."
    ),
  email: z
    .string()
    .trim()
    .max(160, "Email address is too long.")
    .refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Please enter a valid email address (e.g. name@example.com)."
    )
    .optional()
    .default(""),
  residentialArea: z
    .string()
    .trim()
    .max(160, "Residential area must be 160 characters or fewer.")
    .optional()
    .default(""),
  occupationType: z
    .enum(["", "Student", "Occupation"])
    .optional()
    .default(""),
  occupationDetail: z
    .string()
    .trim()
    .max(160, "School or occupation must be 160 characters or fewer.")
    .optional()
    .default(""),
  isFirstTime: z.boolean(),
  heardAboutUs: z
    .string()
    .trim()
    .max(120, "Selection is too long.")
    .optional()
    .default(""),
  consentGiven: z.literal(true, {
    error: "Please confirm your consent for pastoral welcome and follow-up.",
  }),
  prayerRequest: z
    .string()
    .trim()
    .max(1500, "Prayer request must be 1500 characters or fewer.")
    .optional()
    .default(""),
});

export const visitorUpdateSchema = z.object({
  followUpStatus: z.enum(FOLLOW_UP_STATUSES).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const prayerSubmissionSchema = z.object({
  name: z.string().trim().max(120).optional().default("Anonymous"),
  phone: z.string().trim().max(40).optional().default(""),
  email: z
    .string()
    .trim()
    .max(160)
    .refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Please enter a valid email address."
    )
    .optional()
    .default(""),
  requestText: z
    .string()
    .trim()
    .min(5, "Please share your prayer request (at least 5 characters).")
    .max(1500, "Prayer request must be 1500 characters or fewer."),
  isConfidential: z.boolean().optional().default(true),
});

export const prayerUpdateSchema = z.object({
  status: z.enum(PRAYER_STATUSES),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid admin email."),
  password: z.string().min(1, "Please enter your password."),
});

export const discipleshipSignupSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z.string().trim().max(40).optional().default(""),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .max(100),
});

export const discipleshipLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

export const discipleshipApprovalSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
});

export const serviceTimeItemSchema = z.object({
  day: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(80),
  time: z.string().trim().min(1).max(60),
  description: z.string().trim().max(240).optional().default(""),
  isPrimary: z.boolean().optional().default(false),
});

export const ministryItemSchema = z.object({
  name: z.string().trim().min(1).max(80),
  summary: z.string().trim().min(1).max(280),
  schedule: z.string().trim().max(100).optional().default(""),
});

export const churchSettingsUpdateSchema = z.object({
  ministryName: z.string().trim().min(2).max(120),
  shortName: z.string().trim().min(2).max(40),
  welcomeHeadline: z.string().trim().min(4).max(160),
  welcomeMessage: z.string().trim().min(10).max(500),
  introSummary: z.string().trim().min(10).max(600),
  aboutText: z.string().trim().min(10).max(1600),
  visionStatement: z.string().trim().min(5).max(500),
  missionStatement: z.string().trim().min(5).max(500),
  pastorName: z.string().trim().min(2).max(100),
  pastorTitle: z.string().trim().min(2).max(100),
  pastorBio: z.string().trim().min(10).max(1200),
  addressLine: z.string().trim().min(5).max(240),
  directionsNote: z.string().trim().max(400).optional().default(""),
  mapsUrl: z.string().trim().max(400).optional().default(""),
  phone: z.string().trim().min(5).max(40),
  email: z.string().trim().email().max(160),
  whatsappNumber: z.string().trim().min(7).max(40),
  socialLinks: z
    .object({
      instagram: z.string().trim().max(300).optional().default(""),
      facebook: z.string().trim().max(300).optional().default(""),
      youtube: z.string().trim().max(300).optional().default(""),
    })
    .optional(),
  serviceTimes: z.array(serviceTimeItemSchema).min(1).max(10).optional(),
  ministries: z.array(ministryItemSchema).max(16).optional(),
});

export const eventCreateSchema = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.string().trim().max(60).optional().default("Programme"),
  dateLabel: z.string().trim().min(2).max(80),
  timeLabel: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(500),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const announcementCreateSchema = z.object({
  title: z.string().trim().min(2).max(140),
  message: z.string().trim().min(5).max(400),
  badge: z.string().trim().max(40).optional().default("Announcement"),
  isActive: z.boolean().optional().default(true),
  priority: z.number().int().min(0).max(100).optional().default(0),
});

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${sanitized.replace(/"/g, '""')}"`;
}

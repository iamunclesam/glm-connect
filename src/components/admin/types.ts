import type { FollowUpStatus, PrayerStatus } from "@/lib/constants";

export interface AdminVisitorRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  residentialArea: string;
  occupationType: "" | "Student" | "Occupation";
  occupationDetail: string;
  isFirstTime: boolean;
  heardAboutUs: string;
  consentGiven: boolean;
  consentAt: string | null;
  followUpStatus: FollowUpStatus;
  contactedAt: string | null;
  connectedAt: string | null;
  notes: string;
  visitCount: number;
  lastVisitedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AnalyticsOverview {
  totalVisitors: number;
  totalFirstTimers: number;
  newCount: number;
  contactedCount: number;
  connectedCount: number;
  todayCount: number;
  thisWeekCount: number;
}

export interface DailySeriesPoint {
  date: string;
  label: string;
  total: number;
  firstTimers: number;
  returning: number;
}

export interface AdminPrayerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  requestText: string;
  isConfidential: boolean;
  status: PrayerStatus;
  createdAt: string | null;
}

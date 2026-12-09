export const FOLLOW_UP_STATUSES = ["New", "Contacted", "Connected"] as const;
export type FollowUpStatus = (typeof FOLLOW_UP_STATUSES)[number];

export const PRAYER_STATUSES = ["New", "Prayed", "Followed Up"] as const;
export type PrayerStatus = (typeof PRAYER_STATUSES)[number];

export const OCCUPATION_TYPES = ["Student", "Occupation"] as const;
export type OccupationType = (typeof OCCUPATION_TYPES)[number];

export const DISCIPLESHIP_STATUSES = ["pending", "approved", "rejected"] as const;
export type DiscipleshipStatus = (typeof DISCIPLESHIP_STATUSES)[number];

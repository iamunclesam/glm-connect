import { Visitor, type FollowUpStatus, type VisitorDocument } from "@/models/Visitor";

export interface VisitorFilterParams {
  q?: string;
  status?: string;
  firstTime?: string;
  from?: string;
  to?: string;
}

export function buildVisitorMongoFilter(
  params: VisitorFilterParams
): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  if (params.status && params.status !== "All") {
    filter.followUpStatus = params.status as FollowUpStatus;
  }

  if (params.firstTime === "true") {
    filter.isFirstTime = true;
  } else if (params.firstTime === "false") {
    filter.isFirstTime = false;
  }

  if (params.from || params.to) {
    const createdAt: Record<string, Date> = {};
    if (params.from) {
      const start = new Date(params.from);
      if (!Number.isNaN(start.getTime())) {
        start.setUTCHours(0, 0, 0, 0);
        createdAt.$gte = start;
      }
    }
    if (params.to) {
      const end = new Date(params.to);
      if (!Number.isNaN(end.getTime())) {
        end.setUTCHours(23, 59, 59, 999);
        createdAt.$lte = end;
      }
    }
    if (Object.keys(createdAt).length > 0) {
      filter.createdAt = createdAt;
    }
  }

  const queryText = params.q?.trim();
  if (queryText) {
    const escaped = queryText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [
      { fullName: regex },
      { phone: regex },
      { email: regex },
      { residentialArea: regex },
      { occupationType: regex },
      { occupationDetail: regex },
      { heardAboutUs: regex },
    ];
  }

  return filter;
}

export interface DailyAnalyticsPoint {
  date: string;
  label: string;
  total: number;
  firstTimers: number;
  returning: number;
}

export async function getVisitorAnalytics(days = 14) {
  const now = new Date();
  const start = new Date(now);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  start.setUTCHours(0, 0, 0, 0);

  const weekStart = new Date(now);
  weekStart.setUTCDate(weekStart.getUTCDate() - 6);
  weekStart.setUTCHours(0, 0, 0, 0);

  const todayStart = new Date(now);
  todayStart.setUTCHours(0, 0, 0, 0);

  const [
    totalVisitors,
    totalFirstTimers,
    newCount,
    contactedCount,
    connectedCount,
    todayCount,
    thisWeekCount,
    dailyAgg,
  ] = await Promise.all([
    Visitor.countDocuments(),
    Visitor.countDocuments({ isFirstTime: true }),
    Visitor.countDocuments({ followUpStatus: "New" }),
    Visitor.countDocuments({ followUpStatus: "Contacted" }),
    Visitor.countDocuments({ followUpStatus: "Connected" }),
    Visitor.countDocuments({ createdAt: { $gte: todayStart } }),
    Visitor.countDocuments({ createdAt: { $gte: weekStart } }),
    Visitor.aggregate<{
      _id: string;
      total: number;
      firstTimers: number;
      returning: number;
    }>([
      { $match: { createdAt: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          total: { $sum: 1 },
          firstTimers: {
            $sum: { $cond: [{ $eq: ["$isFirstTime", true] }, 1, 0] },
          },
          returning: {
            $sum: { $cond: [{ $eq: ["$isFirstTime", false] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const byDate = new Map(dailyAgg.map((item) => [item._id, item]));
  const series: DailyAnalyticsPoint[] = [];

  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const isoDate = d.toISOString().slice(0, 10);
    const found = byDate.get(isoDate);
    series.push({
      date: isoDate,
      label: d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      total: found?.total ?? 0,
      firstTimers: found?.firstTimers ?? 0,
      returning: found?.returning ?? 0,
    });
  }

  return {
    overview: {
      totalVisitors,
      totalFirstTimers,
      newCount,
      contactedCount,
      connectedCount,
      todayCount,
      thisWeekCount,
    },
    series,
  };
}

export function serializeVisitor(doc: VisitorDocument | Record<string, unknown>) {
  const v = doc as VisitorDocument;
  return {
    id: String(v._id),
    fullName: v.fullName,
    phone: v.phone,
    email: v.email || "",
    residentialArea: v.residentialArea || "",
    occupationType: (v.occupationType === "Student" ||
    v.occupationType === "Occupation"
      ? v.occupationType
      : "") as "" | "Student" | "Occupation",
    occupationDetail: v.occupationDetail || "",
    isFirstTime: Boolean(v.isFirstTime),
    heardAboutUs: v.heardAboutUs || "",
    consentGiven: Boolean(v.consentGiven),
    consentAt: v.consentAt ? new Date(v.consentAt).toISOString() : null,
    followUpStatus: v.followUpStatus,
    contactedAt: v.contactedAt ? new Date(v.contactedAt).toISOString() : null,
    connectedAt: v.connectedAt ? new Date(v.connectedAt).toISOString() : null,
    notes: v.notes || "",
    visitCount: Number(v.visitCount ?? 1),
    lastVisitedAt: v.lastVisitedAt
      ? new Date(v.lastVisitedAt).toISOString()
      : null,
    createdAt: v.createdAt ? new Date(v.createdAt).toISOString() : null,
    updatedAt: v.updatedAt ? new Date(v.updatedAt).toISOString() : null,
  };
}


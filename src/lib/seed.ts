import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { AdminUser } from "@/models/AdminUser";
import { Announcement } from "@/models/Announcement";
import { ChurchSettings } from "@/models/ChurchSettings";
import { EventItem } from "@/models/EventItem";

export const DEFAULT_CHURCH_SETTINGS = {
  key: "primary",
  ministryName: "Gospel Labour Ministry",
  shortName: "GLM",
  welcomeHeadline: "Welcome to Gospel Labour Ministry.",
  welcomeMessage:
    "We are so glad you worshiped with us today. Take less than a minute to share your details so our pastoral family can welcome you personally.",
  introSummary:
    "Gospel Labour Ministry is a vibrant, Christ-centered church family committed to sound biblical teaching, fervent prayer, warm fellowship, and transforming our community with the love of Jesus.",
  aboutText:
    "Founded on the mandate to raise disciples and labourers for God's Kingdom, Gospel Labour Ministry (GLM) is a welcoming home where faith comes alive. Whether you are exploring Christianity for the first time or searching for a church family to grow with, there is a place for you here.",
  visionStatement:
    "To see lives transformed by the Gospel of Christ and equipped to serve faithfully in every sphere of society.",
  missionStatement:
    "Preaching the uncompromised Word, cultivating authentic fellowship, raising Kingdom-minded families, and reaching our city through compassionate outreach.",
  pastorName: "Pastor Emmanuel Adeyemi",
  pastorTitle: "Senior Pastor, Gospel Labour Ministry",
  pastorBio:
    "Pastor Emmanuel Adeyemi has shepherded Gospel Labour Ministry with a deep passion for biblical exposition, family restoration, and community impact. Alongside his family and pastoral team, he warmly welcomes every guest into a culture of grace and spiritual growth.",
  pastorPhotoUrl: "/images/pastor-portrait.jpg",
  addressLine: "14 Grace Avenue, Civic Quarter, City Centre",
  directionsNote:
    "Located two minutes from Central Transit Station. Dedicated guest parking and welcome hosts are available at the main entrance.",
  mapsUrl: "https://maps.google.com/?q=14+Grace+Avenue",
  phone: "+1 (555) 234-8910",
  email: "welcome@glmconnect.org",
  whatsappNumber: "+15552348910",
  socialLinks: {
    instagram: "https://instagram.com/gospellabourministry",
    facebook: "https://facebook.com/gospellabourministry",
    youtube: "https://youtube.com/@gospellabourministry",
  },
  serviceTimes: [
    {
      day: "Sunday",
      name: "Sunday Celebration Service",
      time: "9:00 AM – 11:15 AM",
      description: "Uplifting worship, practical Bible teaching, and children's church.",
      isPrimary: true,
    },
    {
      day: "Wednesday",
      name: "Midweek Word & Prayer",
      time: "6:30 PM – 8:00 PM",
      description: "Interactive Scripture study and corporate prayer.",
      isPrimary: false,
    },
    {
      day: "Friday",
      name: "Youth & Young Adults Fellowship",
      time: "6:00 PM – 7:45 PM",
      description: "Worship, mentoring, and community for teens and young adults.",
      isPrimary: false,
    },
  ],
  ministries: [
    {
      name: "First Impressions & Hospitality",
      summary: "Welcoming every visitor with warmth, guidance, and care from arrival to seat.",
      schedule: "Sundays · 8:00 AM",
    },
    {
      name: "Worship & Creative Arts",
      summary: "Leading the congregation in Spirit-filled praise, choir, and sound production.",
      schedule: "Saturdays · 4:00 PM",
    },
    {
      name: "GLM Kids & Teens",
      summary: "Safe, joyful, age-tailored biblical learning for children and teenagers.",
      schedule: "Sundays · 9:00 AM",
    },
    {
      name: "Compassion & City Outreach",
      summary: "Serving local families with food drives, mentoring, and community care.",
      schedule: "1st & 3rd Saturdays · 10:00 AM",
    },
  ],
  gallery: [
    {
      src: "/images/church-sanctuary.jpg",
      alt: "Sunday morning worship gathering inside the sunlit Gospel Labour Ministry sanctuary",
      caption: "Sunday Celebration Worship",
    },
    {
      src: "/images/gallery-worship.jpg",
      alt: "Congregation and worship team singing together in the main auditorium",
      caption: "Praise & Worship Gathering",
    },
    {
      src: "/images/gallery-fellowship.jpg",
      alt: "Church hospitality volunteers welcoming first-time guests in the foyer",
      caption: "Warm Guest Hospitality",
    },
    {
      src: "/images/gallery-outreach.jpg",
      alt: "Community volunteers serving families during a weekend outreach programme",
      caption: "City Compassion Outreach",
    },
    {
      src: "/images/gallery-youth.jpg",
      alt: "Young adults gathered for small group Bible study and fellowship",
      caption: "Youth & Small Groups",
    },
  ],
};

const DEFAULT_EVENTS = [
  {
    title: "Newcomers Welcome Lunch",
    category: "First Timers",
    dateLabel: "This Sunday",
    timeLabel: "11:30 AM – 12:30 PM",
    location: "GLM Fellowship Lounge",
    description:
      "A relaxed 45-minute gathering right after service to meet Pastor Emmanuel, hear GLM's story, and enjoy lunch together.",
    isFeatured: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    title: "Night of Prayer & Renewal",
    category: "Prayer",
    dateLabel: "Last Friday of the Month",
    timeLabel: "7:00 PM – 9:00 PM",
    location: "Main Sanctuary",
    description:
      "An evening of heartfelt worship, communion, and prayer for families and our city.",
    isFeatured: false,
    isActive: true,
    sortOrder: 2,
  },
  {
    title: "Foundations Membership Class",
    category: "Discipleship",
    dateLabel: "Saturdays (3-Week Track)",
    timeLabel: "10:00 AM – 11:30 AM",
    location: "Room 204 & Online",
    description:
      "Explore core Christian beliefs, discover your spiritual gifts, and connect with a ministry team.",
    isFeatured: false,
    isActive: true,
    sortOrder: 3,
  },
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    title: "Welcome Lunch After Sunday Service",
    message:
      "Joining us for the first time? Stop by the Fellowship Lounge immediately after service for refreshments and a personal hello from our pastors.",
    badge: "This Week",
    isActive: true,
    priority: 10,
  },
  {
    title: "Need Prayer This Week?",
    message:
      "Our intercessory team prays over every submitted request throughout the week. Share a request anytime via GLM Connect.",
    badge: "Pastoral Care",
    isActive: true,
    priority: 5,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    await connectToDatabase();

    // Run all existence checks in parallel — these previously executed as
    // four sequential round-trips on every cold start, slowing the first
    // render of each public page.
    const [existingSettings, eventsCount, announcementsCount, adminCount] =
      await Promise.all([
        ChurchSettings.findOne({ key: "primary" })
          .select({ _id: 1 })
          .lean(),
        EventItem.countDocuments(),
        Announcement.countDocuments(),
        AdminUser.countDocuments(),
      ]);

    if (!existingSettings) {
      await ChurchSettings.create(DEFAULT_CHURCH_SETTINGS);
    }

    if (eventsCount === 0) {
      await EventItem.insertMany(DEFAULT_EVENTS);
    }

    if (announcementsCount === 0) {
      await Announcement.insertMany(DEFAULT_ANNOUNCEMENTS);
    }

    if (adminCount === 0) {
      const passwordHash = await bcrypt.hash(env.adminSeedPassword, 10);
      await AdminUser.create({
        name: env.adminSeedName,
        email: env.adminSeedEmail,
        passwordHash,
        role: "admin",
      });
    }

  })().catch((err) => {
    seedPromise = null;
    throw err;
  });

  return seedPromise;
}

export function resetSeedCacheForTest() {
  seedPromise = null;
}


import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = env.siteUrl.replace(/\/$/, "");
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/register`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/discover`, changeFrequency: "weekly", priority: 0.8 },
  ];
}

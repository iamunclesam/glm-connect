import crypto from "node:crypto";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { QrConfig } from "@/models/QrConfig";

export interface ActiveQrState {
  token: string;
  targetUrl: string;
  version: number;
  generatedBy: string;
  generatedAt: string;
}

function buildQrUrl(baseOrigin: string, token: string): string {
  const cleanOrigin = (baseOrigin || env.siteUrl).replace(/\/$/, "");
  return `${cleanOrigin}/?qr=${encodeURIComponent(token)}`;
}

export async function getActiveQrState(): Promise<ActiveQrState | null> {
  await connectToDatabase();
  const doc = await QrConfig.findOne({ key: "primary" }).lean();
  if (!doc) return null;

  return {
    token: doc.token,
    targetUrl: doc.targetUrl,
    version: doc.version,
    generatedBy: doc.generatedBy || "Administrator",
    generatedAt: doc.generatedAt
      ? new Date(doc.generatedAt).toISOString()
      : new Date().toISOString(),
  };
}

export async function regenerateQrState(options: {
  baseUrl?: string;
  generatedBy: string;
}): Promise<ActiveQrState> {
  await connectToDatabase();
  const existing = await QrConfig.findOne({ key: "primary" });
  const nextVersion = existing ? existing.version + 1 : 1;
  const token = crypto.randomBytes(8).toString("hex");
  const baseOrigin = options.baseUrl?.trim() || env.siteUrl;
  const targetUrl = buildQrUrl(baseOrigin, token);
  const now = new Date();

  const updated = await QrConfig.findOneAndUpdate(
    { key: "primary" },
    {
      $set: {
        token,
        targetUrl,
        version: nextVersion,
        generatedBy: options.generatedBy,
        generatedAt: now,
      },
    },
    { new: true, upsert: true }
  ).lean();

  return {
    token: updated.token,
    targetUrl: updated.targetUrl,
    version: updated.version,
    generatedBy: updated.generatedBy || options.generatedBy,
    generatedAt: new Date(updated.generatedAt).toISOString(),
  };
}


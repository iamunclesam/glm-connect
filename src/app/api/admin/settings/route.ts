import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getPublicChurchBundle,
  invalidateChurchBundleCache,
} from "@/lib/church-data";
import { connectToDatabase } from "@/lib/db";
import { churchSettingsUpdateSchema } from "@/lib/validation";
import { ChurchSettings } from "@/models/ChurchSettings";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bundle = await getPublicChurchBundle({ includeInactive: true });
  return NextResponse.json(bundle);
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = churchSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please review the church settings fields.",
      },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const updated = await ChurchSettings.findOneAndUpdate(
    { key: "primary" },
    { $set: parsed.data },
    { new: true, upsert: true }
  ).lean();
  invalidateChurchBundleCache();

  return NextResponse.json({ settings: updated });
}


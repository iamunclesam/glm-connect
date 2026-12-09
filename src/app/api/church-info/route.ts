import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getPublicChurchBundle } from "@/lib/church-data";

export async function GET() {
  await connection();
  try {
    const bundle = await getPublicChurchBundle();
    return NextResponse.json(bundle);
  } catch (err) {
    console.error("GET /api/church-info error:", err);
    return NextResponse.json(
      { error: "Unable to load church information." },
      { status: 500 }
    );
  }
}


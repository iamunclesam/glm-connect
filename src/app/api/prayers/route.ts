import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { prayerSubmissionSchema } from "@/lib/validation";
import { PrayerRequest } from "@/models/PrayerRequest";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid prayer request payload." },
        { status: 400 }
      );
    }

    const parsed = prayerSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please share your prayer request.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const created = await PrayerRequest.create({
      name: parsed.data.name || "Anonymous",
      phone: parsed.data.phone || "",
      email: parsed.data.email || "",
      requestText: parsed.data.requestText,
      isConfidential: parsed.data.isConfidential,
      status: "New",
    });

    return NextResponse.json(
      {
        id: String(created._id),
        message:
          "Thank you. Your prayer request has been received by our pastoral prayer team.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/prayers error:", err);
    return NextResponse.json(
      { error: "Could not submit your prayer request. Please try again." },
      { status: 500 }
    );
  }
}


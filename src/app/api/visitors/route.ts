import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { serializeVisitor } from "@/lib/visitor-queries";
import {
  normalizeEmail,
  normalizePhone,
  visitorRegistrationSchema,
} from "@/lib/validation";
import { PrayerRequest } from "@/models/PrayerRequest";
import { Visitor } from "@/models/Visitor";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const parsed = visitorRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || "Please check your registration details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedPhone = normalizePhone(data.phone);
    const normalizedEmail = normalizeEmail(data.email);

    await connectToDatabase();

    // Duplicate visitor handling: match by normalized phone or non-empty normalized email
    const duplicateConditions: Record<string, unknown>[] = [{ normalizedPhone }];
    if (normalizedEmail) {
      duplicateConditions.push({ normalizedEmail });
    }

    const existing = await Visitor.findOne({ $or: duplicateConditions });

    let visitorDoc;
    let isDuplicate = false;

    if (existing) {
      isDuplicate = true;
      existing.fullName = data.fullName;
      existing.phone = data.phone;
      if (normalizedEmail) {
        existing.email = normalizedEmail;
        existing.normalizedEmail = normalizedEmail;
      }
      if (data.residentialArea) {
        existing.residentialArea = data.residentialArea;
      }
      if (data.occupationType) {
        existing.occupationType = data.occupationType;
      }
      if (data.occupationDetail) {
        existing.occupationDetail = data.occupationDetail;
      }
      if (data.heardAboutUs && !existing.heardAboutUs) {
        existing.heardAboutUs = data.heardAboutUs;
      }
      existing.consentGiven = true;
      existing.consentAt = new Date();
      existing.visitCount = (existing.visitCount || 1) + 1;
      existing.lastVisitedAt = new Date();
      visitorDoc = await existing.save();
    } else {
      visitorDoc = await Visitor.create({
        fullName: data.fullName,
        phone: data.phone,
        normalizedPhone,
        email: normalizedEmail,
        normalizedEmail,
        residentialArea: data.residentialArea || "",
        occupationType: data.occupationType || "",
        occupationDetail: data.occupationDetail || "",
        isFirstTime: data.isFirstTime,
        heardAboutUs: data.heardAboutUs || "",
        consentGiven: true,
        consentAt: new Date(),
        followUpStatus: "New",
        visitCount: 1,
        lastVisitedAt: new Date(),
      });
    }

    if (data.prayerRequest && data.prayerRequest.trim().length >= 5) {
      await PrayerRequest.create({
        name: data.fullName,
        phone: data.phone,
        email: normalizedEmail,
        requestText: data.prayerRequest.trim(),
        isConfidential: true,
        status: "New",
      });
    }

    const firstName = data.fullName.split(/\s+/)[0] || data.fullName;

    return NextResponse.json(
      {
        visitor: serializeVisitor(visitorDoc),
        isDuplicate,
        firstName,
        message: isDuplicate
          ? `Welcome back, ${firstName}! We've refreshed your connection details.`
          : `Welcome to Gospel Labour Ministry, ${firstName}!`,
      },
      { status: isDuplicate ? 200 : 201 }
    );
  } catch (err) {
    console.error("POST /api/visitors error:", err);
    return NextResponse.json(
      { error: "Unable to complete registration right now. Please try again." },
      { status: 500 }
    );
  }
}


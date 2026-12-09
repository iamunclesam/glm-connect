import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { discipleshipSignupSchema } from "@/lib/validation";
import { DiscipleshipMember } from "@/models/DiscipleshipMember";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = discipleshipSignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const email = parsed.data.email.toLowerCase();
    const existing = await DiscipleshipMember.findOne({ email }).lean();

    if (existing) {
      if (existing.status === "pending") {
        return NextResponse.json(
          {
            error:
              "An account with this email is already awaiting administrator approval.",
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const created = await DiscipleshipMember.create({
      fullName: parsed.data.fullName,
      email,
      phone: parsed.data.phone || "",
      passwordHash,
      status: "pending",
    });

    return NextResponse.json(
      {
        member: {
          id: String(created._id),
          fullName: created.fullName,
          email: created.email,
          status: created.status,
        },
        message:
          "Signup submitted! An administrator must approve your account before you can sign in.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/discipleship/signup error:", err);
    return NextResponse.json(
      { error: "Unable to submit signup right now." },
      { status: 500 }
    );
  }
}


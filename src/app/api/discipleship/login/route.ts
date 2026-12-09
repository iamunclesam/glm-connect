import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import {
  DISCIPLESHIP_SESSION_COOKIE,
  getSessionCookieOptions,
  signDiscipleshipToken,
} from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { discipleshipLoginSchema } from "@/lib/validation";
import { DiscipleshipMember } from "@/models/DiscipleshipMember";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = discipleshipLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const email = parsed.data.email.toLowerCase();
    const member = await DiscipleshipMember.findOne({ email });
    if (!member) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, member.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (member.status === "pending") {
      return NextResponse.json(
        {
          error:
            "Your Discipleship Unit account is pending administrator approval. Please check back once approved.",
          status: "pending",
        },
        { status: 403 }
      );
    }

    if (member.status === "rejected") {
      return NextResponse.json(
        {
          error:
            "Your signup request was not approved. Please contact the church administrator.",
          status: "rejected",
        },
        { status: 403 }
      );
    }

    member.lastLoginAt = new Date();
    await member.save();

    const token = await signDiscipleshipToken({
      sub: String(member._id),
      email: member.email,
      name: member.fullName,
    });

    const response = NextResponse.json({
      member: {
        id: String(member._id),
        fullName: member.fullName,
        email: member.email,
        status: member.status,
      },
    });

    const cookieOpts = getSessionCookieOptions(DISCIPLESHIP_SESSION_COOKIE);
    response.cookies.set(cookieOpts.name, token, cookieOpts);
    return response;
  } catch (err) {
    console.error("POST /api/discipleship/login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}


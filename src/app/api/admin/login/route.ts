import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { getSessionCookieOptions, signAdminToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { adminLoginSchema } from "@/lib/validation";
import { AdminUser } from "@/models/AdminUser";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    await ensureSeeded();

    const email = parsed.data.email.toLowerCase();
    const admin = await AdminUser.findOne({ email });
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, admin.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = await signAdminToken({
      sub: String(admin._id),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    const response = NextResponse.json({
      admin: {
        id: String(admin._id),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });

    const cookieOpts = getSessionCookieOptions();
    response.cookies.set(cookieOpts.name, token, cookieOpts);
    return response;
  } catch (err) {
    console.error("POST /api/admin/login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}


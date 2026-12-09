import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

export const ADMIN_SESSION_COOKIE = "glm_admin_session";
export const DISCIPLESHIP_SESSION_COOKIE = "glm_discipleship_session";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
  scope: "admin";
}

export interface DiscipleshipSessionPayload {
  sub: string;
  email: string;
  name: string;
  scope: "discipleship";
}

function getSecretKey(): Uint8Array {
  return new TextEncoder().encode(env.adminJwtSecret);
}

export async function signAdminToken(
  payload: Omit<AdminSessionPayload, "scope">
): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
    scope: "admin",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      !payload.sub ||
      typeof payload.email !== "string" ||
      payload.scope !== "admin"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "Administrator",
      role: typeof payload.role === "string" ? payload.role : "admin",
      scope: "admin",
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function signDiscipleshipToken(
  payload: Omit<DiscipleshipSessionPayload, "scope">
): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    scope: "discipleship",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyDiscipleshipToken(
  token: string
): Promise<DiscipleshipSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      !payload.sub ||
      typeof payload.email !== "string" ||
      payload.scope !== "discipleship"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name:
        typeof payload.name === "string"
          ? payload.name
          : "Discipleship Member",
      scope: "discipleship",
    };
  } catch {
    return null;
  }
}

export async function getDiscipleshipSession(): Promise<DiscipleshipSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(DISCIPLESHIP_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyDiscipleshipToken(token);
}

export function getSessionCookieOptions(name = ADMIN_SESSION_COOKIE) {
  return {
    name,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

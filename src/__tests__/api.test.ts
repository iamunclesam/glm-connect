import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const cookieJar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      cookieJar.has(name) ? { name, value: cookieJar.get(name)! } : undefined,
    set: (name: string, value: string) => {
      cookieJar.set(name, value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  }),
}));

import { connectToDatabase, disconnectDatabase } from "@/lib/db";
import { ensureSeeded, resetSeedCacheForTest } from "@/lib/seed";
import { verifyAdminToken, verifyDiscipleshipToken } from "@/lib/auth";
import { escapeCsvCell, normalizePhone } from "@/lib/validation";
import { DiscipleshipMember } from "@/models/DiscipleshipMember";
import { PrayerRequest } from "@/models/PrayerRequest";
import { QrConfig } from "@/models/QrConfig";
import { Visitor } from "@/models/Visitor";
import { POST as registerVisitor } from "@/app/api/visitors/route";
import { POST as submitPrayer } from "@/app/api/prayers/route";
import { GET as getQr } from "@/app/api/qr/route";
import { POST as adminLogin } from "@/app/api/admin/login/route";
import { GET as listVisitors } from "@/app/api/admin/visitors/route";
import { PATCH as patchVisitor } from "@/app/api/admin/visitors/[id]/route";
import { GET as exportCsv } from "@/app/api/admin/visitors/export/route";
import { POST as regenerateQr } from "@/app/api/admin/qr/route";
import { PATCH as approveDiscipleship } from "@/app/api/admin/discipleship/[id]/route";
import { POST as discipleshipSignup } from "@/app/api/discipleship/signup/route";
import { POST as discipleshipLogin } from "@/app/api/discipleship/login/route";
import { GET as getDiscipleshipQr } from "@/app/api/discipleship/qr/route";

describe("GLM Connect API & Data Layer", () => {
  beforeAll(async () => {
    await connectToDatabase();
    await ensureSeeded();
  });

  beforeEach(async () => {
    cookieJar.clear();
    await Visitor.deleteMany({});
    await PrayerRequest.deleteMany({});
    await DiscipleshipMember.deleteMany({});
    await QrConfig.deleteMany({});
    resetSeedCacheForTest();
    await ensureSeeded();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it("seeds zero demo visitor records by default", async () => {
    expect(await Visitor.countDocuments()).toBe(0);
    expect(await PrayerRequest.countDocuments()).toBe(0);
    expect(await DiscipleshipMember.countDocuments()).toBe(0);
  });

  it("normalizes phone numbers and escapes CSV formula prefixes", () => {
    expect(normalizePhone("+1 (555) 234-5678")).toBe("+15552345678");
    expect(normalizePhone("0803 123 4567")).toBe("08031234567");
    expect(escapeCsvCell("=CMD('calc')")).toBe(`"'=CMD('calc')"`);
    expect(escapeCsvCell('Jane "Doe"')).toBe(`"Jane ""Doe"""`);
  });

  it("validates visitor registration and rejects missing consent", async () => {
    const req = new Request("http://localhost:3000/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Sarah Johnson",
        phone: "+1 555 888 1234",
        isFirstTime: true,
        consentGiven: false,
      }),
    });

    const res = await registerVisitor(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toMatch(/consent/i);
  });

  it("registers a first-timer with student/occupation fields, creates linked prayer, and handles duplicate visits", async () => {
    const firstReq = new Request("http://localhost:3000/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Sarah Johnson",
        phone: "+1 (555) 888-1234",
        email: "sarah@example.com",
        residentialArea: "Civic Quarter",
        occupationType: "Student",
        occupationDetail: "University of Lagos, Computer Science",
        isFirstTime: true,
        heardAboutUs: "Invited by a Friend or Family",
        consentGiven: true,
        prayerRequest: "Praying for wisdom and peace in my studies.",
      }),
    });

    const res1 = await registerVisitor(firstReq);
    expect(res1.status).toBe(201);
    const json1 = await res1.json();
    expect(json1.isDuplicate).toBe(false);
    expect(json1.firstName).toBe("Sarah");
    expect(json1.visitor.occupationType).toBe("Student");
    expect(json1.visitor.occupationDetail).toBe(
      "University of Lagos, Computer Science"
    );
    expect(json1.visitor.followUpStatus).toBe("New");
    expect(json1.visitor.visitCount).toBe(1);

    expect(await PrayerRequest.countDocuments()).toBe(1);

    const secondReq = new Request("http://localhost:3000/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Sarah Johnson",
        phone: "+15558881234",
        email: "",
        residentialArea: "Oakwood Heights",
        occupationType: "Occupation",
        occupationDetail: "Junior Software Engineer",
        isFirstTime: false,
        consentGiven: true,
      }),
    });

    const res2 = await registerVisitor(secondReq);
    expect(res2.status).toBe(200);
    const json2 = await res2.json();
    expect(json2.isDuplicate).toBe(true);
    expect(json2.visitor.visitCount).toBe(2);
    expect(json2.visitor.occupationType).toBe("Occupation");
    expect(json2.visitor.occupationDetail).toBe("Junior Software Engineer");
    expect(await Visitor.countDocuments()).toBe(1);
  });

  it("submits standalone prayer requests", async () => {
    const req = new Request("http://localhost:3000/api/prayers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Anonymous",
        requestText: "Please pray for my family's health this month.",
        isConfidential: true,
      }),
    });

    const res = await submitPrayer(req);
    expect(res.status).toBe(201);
    expect(await PrayerRequest.countDocuments()).toBe(1);
  });

  it("enforces Discipleship signup approval, isolates tokens, and propagates regenerated QR codes", async () => {
    // Unauthenticated QR endpoints are blocked
    const unauthQr = await getQr(new NextRequest("http://localhost:3000/api/qr"));
    expect(unauthQr.status).toBe(401);

    const unauthDiscQr = await getDiscipleshipQr(
      new NextRequest("http://localhost:3000/api/discipleship/qr")
    );
    expect(unauthDiscQr.status).toBe(401);

    // 1. Discipleship member signs up
    const signupRes = await discipleshipSignup(
      new Request("http://localhost:3000/api/discipleship/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Chidi Nwosu",
          email: "chidi@glmconnect.org",
          phone: "+1 555 444 9900",
          password: "StrongPassword123!",
        }),
      })
    );
    expect(signupRes.status).toBe(201);
    const signupJson = await signupRes.json();
    const memberId = signupJson.member.id as string;
    expect(signupJson.member.status).toBe("pending");

    // 2. Login blocked before admin approval
    const pendingLoginRes = await discipleshipLogin(
      new Request("http://localhost:3000/api/discipleship/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "chidi@glmconnect.org",
          password: "StrongPassword123!",
        }),
      })
    );
    expect(pendingLoginRes.status).toBe(403);

    // 3. Admin signs in and approves member
    const adminLoginRes = await adminLogin(
      new Request("http://localhost:3000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "admin@glmconnect.org",
          password: "GLMConnect2026!",
        }),
      })
    );
    expect(adminLoginRes.status).toBe(200);
    const adminCookie = adminLoginRes.cookies.get("glm_admin_session")?.value ?? "";
    expect(adminCookie).toBeTruthy();
    cookieJar.set("glm_admin_session", adminCookie);

    const approveRes = await approveDiscipleship(
      new Request(`http://localhost:3000/api/admin/discipleship/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved" }),
      }),
      { params: Promise.resolve({ id: memberId }) } as never
    );
    expect(approveRes.status).toBe(200);
    expect((await approveRes.json()).member.status).toBe("approved");

    // 4. Admin regenerates QR code v1, then v2
    const qr1Res = await regenerateQr(
      new NextRequest("http://localhost:3000/api/admin/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseUrl: "https://glmconnect.org" }),
      })
    );
    expect(qr1Res.status).toBe(201);
    const qr1Json = await qr1Res.json();
    expect(qr1Json.qr.version).toBe(1);

    const qr2Res = await regenerateQr(
      new NextRequest("http://localhost:3000/api/admin/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseUrl: "https://glmconnect.org" }),
      })
    );
    expect(qr2Res.status).toBe(201);
    const qr2Json = await qr2Res.json();
    expect(qr2Json.qr.version).toBe(2);
    expect(qr2Json.qr.token).not.toBe(qr1Json.qr.token);

    // 5. Switch to Discipleship-only session (clear admin cookie)
    cookieJar.delete("glm_admin_session");
    const memberLoginRes = await discipleshipLogin(
      new Request("http://localhost:3000/api/discipleship/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "chidi@glmconnect.org",
          password: "StrongPassword123!",
        }),
      })
    );
    expect(memberLoginRes.status).toBe(200);
    const memberCookie =
      memberLoginRes.cookies.get("glm_discipleship_session")?.value ?? "";
    expect(memberCookie).toBeTruthy();
    expect(await verifyDiscipleshipToken(memberCookie)).toBeTruthy();
    expect(await verifyAdminToken(memberCookie)).toBeNull();
    cookieJar.set("glm_discipleship_session", memberCookie);

    // Discipleship member CANNOT access admin endpoints
    const forbiddenAdmin = await listVisitors(
      new NextRequest("http://localhost:3000/api/admin/visitors")
    );
    expect(forbiddenAdmin.status).toBe(401);

    // Discipleship member sees the latest regenerated QR code v2
    const discQrMeta = await getDiscipleshipQr(
      new NextRequest("http://localhost:3000/api/discipleship/qr")
    );
    expect(discQrMeta.status).toBe(200);
    const discQrJson = await discQrMeta.json();
    expect(discQrJson.active).toBe(true);
    expect(discQrJson.qr.version).toBe(2);
    expect(discQrJson.qr.token).toBe(qr2Json.qr.token);

    const discQrSvg = await getDiscipleshipQr(
      new NextRequest("http://localhost:3000/api/discipleship/qr?format=svg&download=1")
    );
    expect(discQrSvg.status).toBe(200);
    expect(discQrSvg.headers.get("content-type")).toContain("image/svg+xml");
    expect(await discQrSvg.text()).toContain("<svg");
  });

  it("protects admin endpoints and supports visitor status updates and CSV export", async () => {
    const unauthRes = await listVisitors(
      new NextRequest("http://localhost:3000/api/admin/visitors")
    );
    expect(unauthRes.status).toBe(401);

    const vRes = await registerVisitor(
      new Request("http://localhost:3000/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Daniel Mensah",
          phone: "+1 555 222 3344",
          email: "daniel@example.com",
          occupationType: "Occupation",
          occupationDetail: "Architect",
          isFirstTime: true,
          consentGiven: true,
        }),
      })
    );
    const vJson = await vRes.json();
    const visitorId = vJson.visitor.id as string;

    const loginRes = await adminLogin(
      new Request("http://localhost:3000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "admin@glmconnect.org",
          password: "GLMConnect2026!",
        }),
      })
    );
    expect(loginRes.status).toBe(200);
    const cookieVal = loginRes.cookies.get("glm_admin_session")?.value ?? "";
    expect(cookieVal).toBeTruthy();
    expect(await verifyAdminToken(cookieVal)).toBeTruthy();
    cookieJar.set("glm_admin_session", cookieVal);

    const listRes = await listVisitors(
      new NextRequest("http://localhost:3000/api/admin/visitors?status=New")
    );
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.visitors).toHaveLength(1);
    expect(listJson.analytics.overview.totalFirstTimers).toBe(1);

    const patchRes = await patchVisitor(
      new Request(`http://localhost:3000/api/admin/visitors/${visitorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          followUpStatus: "Contacted",
          notes: "Called and welcomed warmly.",
        }),
      }),
      { params: Promise.resolve({ id: visitorId }) } as never
    );
    expect(patchRes.status).toBe(200);
    const patchJson = await patchRes.json();
    expect(patchJson.visitor.followUpStatus).toBe("Contacted");

    const csvRes = await exportCsv(
      new NextRequest("http://localhost:3000/api/admin/visitors/export")
    );
    expect(csvRes.status).toBe(200);
    const csvText = await csvRes.text();
    expect(csvText).toContain("Daniel Mensah");
    expect(csvText).toContain("Architect");
    expect(csvText).toContain("Contacted");
  });
});

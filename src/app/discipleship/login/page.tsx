"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Eye, EyeOff, QrCode } from "lucide-react";
import { GlmLogo } from "@/components/GlmLogo";

export default function DiscipleshipLoginPage() {
  const router = useRouter();
  const titleId = useId();
  const emailId = useId();
  const passwordId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/discipleship/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to sign in.");
        return;
      }
      router.push("/discipleship/qr");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center bg-[#F7F7F8] px-4 py-12"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#E4E5E9] bg-white p-7 shadow-sm sm:p-9">
        <div className="flex items-center justify-between">
          <Link href="/">
            <GlmLogo subtitle="Discipleship Unit" />
          </Link>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF2F2] text-[#E60000]">
            <QrCode className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <h1
          id={titleId}
          tabIndex={-1}
          className="mt-6 font-serif text-2xl font-medium text-[#141518]"
        >
          Discipleship Unit Sign In
        </h1>
        <p className="mt-1.5 text-sm text-[#525660]">
          Sign in to view the active GLM Connect QR code. Only administrator-approved
          Discipleship Unit members can access this page.
        </p>

        <form
          onSubmit={handleSubmit}
          aria-labelledby={titleId}
          className="mt-6 space-y-5"
        >
          <div>
            <label
              htmlFor={emailId}
              className="mb-1.5 block text-sm font-semibold text-[#141518]"
            >
              Email Address
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@example.com"
              className="glm-input"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor={passwordId}
                className="block text-sm font-semibold text-[#141518]"
              >
                Password
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#525660] hover:text-[#141518]"
              >
                {showPassword ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{showPassword ? "Hide" : "Show"}</span>
              </button>
            </div>
            <input
              id={passwordId}
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glm-input"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#991B1B]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#E60000] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C40000] disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign In to QR Code"}
          </button>
        </form>

        <div className="mt-6 space-y-2 border-t border-[#E4E5E9] pt-4 text-center text-sm">
          <p>
            <span className="text-[#525660]">New to the Discipleship Unit? </span>
            <Link
              href="/discipleship/signup"
              className="font-semibold text-[#B30000] hover:underline"
            >
              Sign Up →
            </Link>
          </p>
          <p>
            <Link
              href="/"
              className="text-xs font-semibold text-[#525660] hover:text-[#141518]"
            >
              ← Return to GLM Welcome Page
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}


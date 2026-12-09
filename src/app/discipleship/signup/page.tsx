"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { CheckCircle2, Eye, EyeOff, UserPlus } from "lucide-react";
import { GlmLogo } from "@/components/GlmLogo";

export default function DiscipleshipSignupPage() {
  const titleId = useId();
  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const passwordId = useId();
  const confirmId = useId();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/discipleship/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to complete signup.");
        return;
      }
      setSubmittedMessage(
        json.message ||
          "Your signup request has been submitted and is awaiting administrator approval."
      );
    } catch {
      setError("Network error while submitting signup.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center bg-[#F7F7F8] px-4 py-10"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#E4E5E9] bg-white p-7 shadow-sm sm:p-9">
        <div className="flex items-center justify-between">
          <Link href="/">
            <GlmLogo subtitle="Discipleship Unit" />
          </Link>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF2F2] text-[#E60000]">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        {submittedMessage ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-[#F3D1D1] bg-[#FFF8F8] p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#E60000]"
                  aria-hidden="true"
                />
                <div>
                  <h1 className="text-lg font-bold text-[#141518]">
                    Awaiting Admin Approval
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#525660]">
                    {submittedMessage}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              <Link
                href="/discipleship/login"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#E60000] px-6 py-3 text-sm font-semibold text-white hover:bg-[#C40000]"
              >
                Go to Discipleship Sign In
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-[#525660] hover:text-[#141518]"
              >
                ← Return to GLM Welcome Page
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1
              id={titleId}
              tabIndex={-1}
              className="mt-6 font-serif text-2xl font-medium text-[#141518]"
            >
              Discipleship Unit Sign Up
            </h1>
            <p className="mt-1.5 text-sm text-[#525660]">
              Create an account to access the GLM Connect QR code. An administrator must
              approve your signup before you can sign in.
            </p>

            <form
              onSubmit={handleSubmit}
              aria-labelledby={titleId}
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor={nameId}
                  className="mb-1.5 block text-sm font-semibold text-[#141518]"
                >
                  Full Name <span className="text-[#E60000]">*</span>
                </label>
                <input
                  id={nameId}
                  name="fullName"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="glm-input"
                />
              </div>

              <div>
                <label
                  htmlFor={emailId}
                  className="mb-1.5 block text-sm font-semibold text-[#141518]"
                >
                  Email Address <span className="text-[#E60000]">*</span>
                </label>
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="glm-input"
                />
              </div>

              <div>
                <label
                  htmlFor={phoneId}
                  className="mb-1.5 block text-sm font-semibold text-[#141518]"
                >
                  Phone Number{" "}
                  <span className="font-normal text-[#525660]">(optional)</span>
                </label>
                <input
                  id={phoneId}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 000 0000"
                  className="glm-input"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor={passwordId}
                    className="block text-sm font-semibold text-[#141518]"
                  >
                    Password <span className="text-[#E60000]">*</span>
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
                <p id={`${passwordId}-hint`} className="mb-1.5 text-xs text-[#525660]">
                  At least 8 characters.
                </p>
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  aria-describedby={`${passwordId}-hint`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glm-input"
                />
              </div>

              <div>
                <label
                  htmlFor={confirmId}
                  className="mb-1.5 block text-sm font-semibold text-[#141518]"
                >
                  Confirm Password <span className="text-[#E60000]">*</span>
                </label>
                <input
                  id={confirmId}
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                {submitting ? "Submitting..." : "Request Discipleship Access"}
              </button>
            </form>

            <div className="mt-6 border-t border-[#E4E5E9] pt-4 text-center text-sm">
              <span className="text-[#525660]">Already approved? </span>
              <Link
                href="/discipleship/login"
                className="font-semibold text-[#B30000] hover:underline"
              >
                Sign In →
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}


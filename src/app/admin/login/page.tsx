"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { GlmLogo } from "@/components/GlmLogo";

export default function AdminLoginPage() {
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
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Invalid email or password.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="glm-app-frame">
      <div className="glm-phone">
        <header className="glm-app-hero">
          <div className="glm-home-indicator" aria-hidden="true" />
          <GlmLogo compact inverted subtitle="Admin" />
          <h1
            id={titleId}
            className="mt-4 text-xl font-bold leading-tight tracking-tight text-white"
          >
            Sign in
          </h1>
          <p className="mt-1 text-sm text-white/85">
            Show the QR and watch today’s registrations.
          </p>
        </header>

        <div className="glm-app-sheet">
          <main id="main-content" className="flex min-h-0 flex-1 flex-col">
            <form
              onSubmit={handleSubmit}
              aria-labelledby={titleId}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pt-6 pb-4">
                <div>
                  <label
                    htmlFor={emailId}
                    className="mb-1.5 block text-sm font-semibold text-[#141518]"
                  >
                    Email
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
                    placeholder="admin@glmconnect.org"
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
                      className="inline-flex min-h-11 cursor-pointer items-center gap-1 text-xs font-semibold text-[#525660]"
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
              </div>

              <div className="glm-app-dock">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-13 w-full cursor-pointer items-center justify-center rounded-2xl bg-[#E60000] px-6 py-3.5 text-base font-semibold text-white disabled:opacity-60"
                >
                  {submitting ? "Signing in…" : "Open admin"}
                </button>
              </div>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
}

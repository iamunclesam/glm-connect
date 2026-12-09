"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { PublicChurchSettings, ServiceTimeItem } from "@/lib/church-data";
import { RecommendedMessages } from "@/components/RecommendedMessages";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { buildRecommendedMessages } from "@/lib/recommended-messages";

interface RegistrationResult {
  firstName: string;
  isDuplicate: boolean;
  message: string;
  fullName: string;
  phone: string;
}

const HEARD_OPTIONS = [
  "Invited by a Friend or Family",
  "Social Media (Instagram / Facebook / YouTube)",
  "Walk-in / Passing By",
  "Community Outreach",
  "Online Search",
  "Other",
];

export function RegistrationForm({
  settings,
  nextService,
}: {
  settings: PublicChurchSettings;
  nextService: ServiceTimeItem | null;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const thankYouHeadingRef = useRef<HTMLHeadingElement>(null);
  const formTitleId = useId();
  const fullNameId = useId();
  const phoneId = useId();
  const emailId = useId();
  const areaId = useId();
  const occupationDetailId = useId();
  const heardId = useId();
  const prayerId = useId();
  const consentId = useId();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [residentialArea, setResidentialArea] = useState("");
  const [occupationType, setOccupationType] = useState<"" | "Student" | "Occupation">("");
  const [occupationDetail, setOccupationDetail] = useState("");
  const [isFirstTime, setIsFirstTime] = useState<"yes" | "no" | "">("");
  const [heardAboutUs, setHeardAboutUs] = useState("");
  const [showPrayerField, setShowPrayerField] = useState(false);
  const [prayerRequest, setPrayerRequest] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [result, setResult] = useState<RegistrationResult | null>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const flagged = new WeakSet<Element>();
    const syncField = (el: EventTarget | null, announce = false) => {
      if (
        !(
          el instanceof HTMLInputElement ||
          el instanceof HTMLSelectElement ||
          el instanceof HTMLTextAreaElement
        )
      ) {
        return;
      }

      let isInvalid = false;
      try {
        isInvalid = el.matches(":user-invalid");
      } catch {
        isInvalid = !el.validity.valid;
      }

      if (isInvalid) {
        el.setAttribute("aria-invalid", "true");
        const errId = el.dataset.error;
        if (errId) {
          const ids = (el.getAttribute("aria-describedby") || "")
            .split(/\s+/)
            .filter((x) => x && x !== errId);
          ids.push(errId);
          el.setAttribute("aria-describedby", ids.join(" "));
        }
        flagged.add(el);
        if (announce && errId) {
          const errNode = document.getElementById(errId);
          if (errNode?.textContent) {
            setLiveAnnouncement(errNode.textContent.trim());
          }
        }
      } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
        el.setAttribute("aria-invalid", "false");
        const errId = el.dataset.error;
        if (errId) {
          const ids = (el.getAttribute("aria-describedby") || "")
            .split(/\s+/)
            .filter((x) => x && x !== errId);
          if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
          else el.removeAttribute("aria-describedby");
        }
        flagged.delete(el);
      }
    };

    form
      .querySelectorAll("input, select, textarea")
      .forEach((el) => el.setAttribute("aria-invalid", "false"));

    const onBlur = (e: FocusEvent) => syncField(e.target, true);
    const onInput = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target?.getAttribute("aria-invalid") === "true") {
        syncField(target, false);
      }
    };
    const onChange = (e: Event) => syncField(e.target, true);
    const onInvalid = (e: Event) => syncField(e.target, false);

    form.addEventListener("blur", onBlur, true);
    form.addEventListener("input", onInput);
    form.addEventListener("change", onChange, true);
    form.addEventListener("invalid", onInvalid, true);

    return () => {
      form.removeEventListener("blur", onBlur, true);
      form.removeEventListener("input", onInput);
      form.removeEventListener("change", onChange, true);
      form.removeEventListener("invalid", onInvalid, true);
    };
  }, [result]);

  useEffect(() => {
    if (result) {
      document.title = `You're connected, ${result.firstName} | GLM Connect`;
      thankYouHeadingRef.current?.focus();
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(12);
      }
    }
  }, [result]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError("");

    const form = formRef.current;
    if (form && !form.checkValidity()) {
      form.querySelectorAll("input, select, textarea").forEach((el) => {
        if (
          el instanceof HTMLInputElement ||
          el instanceof HTMLSelectElement ||
          el instanceof HTMLTextAreaElement
        ) {
          if (!el.validity.valid) {
            el.classList.add("user-invalid-fallback");
            el.setAttribute("aria-invalid", "true");
          }
        }
      });
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      setServerError("Please complete the highlighted required fields above.");
      return;
    }

    if (isFirstTime === "") {
      setServerError("Please let us know whether this is your first time visiting GLM.");
      return;
    }

    if (!consentGiven) {
      setServerError("Please confirm your consent so we can welcome and follow up with you.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          residentialArea: residentialArea.trim(),
          occupationType,
          occupationDetail: occupationDetail.trim(),
          isFirstTime: isFirstTime === "yes",
          heardAboutUs,
          consentGiven: true,
          prayerRequest: showPrayerField ? prayerRequest.trim() : "",
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error || "Unable to complete registration. Please try again.");
        return;
      }

      setResult({
        firstName: json.firstName || fullName.trim().split(/\s+/)[0],
        isDuplicate: Boolean(json.isDuplicate),
        message: json.message,
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
    } catch {
      setServerError("Network error while submitting. Please check your connection and retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const siteUrl =
      typeof window !== "undefined" ? window.location.origin : "https://glmconnect.org";
    const messages = buildRecommendedMessages({
      firstName: result.firstName,
      settings,
      nextService,
      siteUrl,
    });

    return (
      <section aria-live="polite" className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-5">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF3] text-[#166534]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#166534]">
            {result.isDuplicate ? "Details updated" : "Registration successful"}
          </p>
          <h2
            ref={thankYouHeadingRef}
            tabIndex={-1}
            className="mt-1.5 text-[1.65rem] font-bold leading-tight tracking-tight text-[#141518] outline-none"
          >
            {result.isDuplicate
              ? `Good to see you again, ${result.firstName}`
              : `You're in, ${result.firstName}`}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#525660]">
            {result.message ||
              `The ${settings.ministryName} welcome team has your details. Save the messages below for WhatsApp, invites, and your next service.`}
          </p>

          {nextService && (
            <div className="mt-5 rounded-2xl border border-[#E4E5E9] bg-[#F7F7F8] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#525660]">
                Next gathering
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#141518]">
                <Calendar className="h-4 w-4 shrink-0 text-[#E60000]" aria-hidden="true" />
                <span>
                  {nextService.name} · {nextService.day}, {nextService.time}
                </span>
              </p>
              <p className="mt-1.5 flex items-start gap-2 text-sm text-[#525660]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{settings.addressLine}</span>
              </p>
            </div>
          )}

          <RecommendedMessages messages={messages} ministryName={settings.ministryName} />

          <div className="mt-5">
            <WhatsAppButton
              whatsappNumber={settings.whatsappNumber}
              message={messages.find((item) => item.id === "pastor")?.body}
              label="Send welcome-team WhatsApp"
              className="w-full"
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      aria-labelledby={formTitleId}
      noValidate
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-pb-8 px-5 pb-4 pt-5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-black">
          Registration
        </p>
        <h2
          id={formTitleId}
          tabIndex={-1}
          className="mt-1 text-[1.45rem] font-extrabold leading-tight tracking-tight text-black"
        >
          Welcome — tell us who you are
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#525660]">
          {settings.welcomeMessage}
        </p>

        <div className="mt-5 space-y-5">
          <div>
            <label htmlFor={fullNameId} className="mb-1.5 block text-sm font-semibold text-[#141518]">
              Full name <span className="text-[#E60000]" aria-hidden="true">*</span>
            </label>
            <input
              id={fullNameId}
              name="fullName"
              type="text"
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
              enterKeyHint="next"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                e.target.classList.remove("user-invalid-fallback");
              }}
              data-error={`${fullNameId}-err`}
              placeholder="e.g. Sarah Johnson"
              className="glm-input"
            />
            <p id={`${fullNameId}-err`} className="glm-error-msg">
              Please enter your full name (at least 2 characters).
            </p>
          </div>

          <div>
            <label htmlFor={phoneId} className="mb-1 block text-sm font-semibold text-[#141518]">
              Phone number <span className="text-[#E60000]" aria-hidden="true">*</span>
            </label>
            <p id={`${phoneId}-hint`} className="mb-1.5 text-xs text-[#525660]">
              Used for a welcome check-in on WhatsApp.
            </p>
            <input
              id={phoneId}
              name="phone"
              type="tel"
              inputMode="tel"
              required
              minLength={7}
              maxLength={40}
              pattern=".*(\d.*){7,}"
              autoComplete="tel"
              enterKeyHint="next"
              aria-describedby={`${phoneId}-hint`}
              data-error={`${phoneId}-err`}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                e.target.classList.remove("user-invalid-fallback");
              }}
              placeholder="e.g. +1 555 234 5678"
              className="glm-input"
            />
            <p id={`${phoneId}-err`} className="glm-error-msg">
              Please enter a valid phone number (at least 7 digits).
            </p>
          </div>

          <div>
            <label htmlFor={emailId} className="mb-1 block text-sm font-semibold text-[#141518]">
              Email <span className="font-normal text-[#525660]">(optional)</span>
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              data-error={`${emailId}-err`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                e.target.classList.remove("user-invalid-fallback");
              }}
              placeholder="you@example.com"
              className="glm-input"
            />
            <p id={`${emailId}-err`} className="glm-error-msg">
              Enter a valid email address in the format name@example.com.
            </p>
          </div>

          <div>
            <label htmlFor={areaId} className="mb-1.5 block text-sm font-semibold text-[#141518]">
              Neighbourhood <span className="font-normal text-[#525660]">(optional)</span>
            </label>
            <input
              id={areaId}
              name="residentialArea"
              type="text"
              maxLength={160}
              autoComplete="address-level2"
              enterKeyHint="next"
              value={residentialArea}
              onChange={(e) => setResidentialArea(e.target.value)}
              placeholder="e.g. Civic Quarter"
              className="glm-input"
            />
          </div>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#141518]">
              Student or Occupation?{" "}
              <span className="font-normal text-[#525660]">(optional)</span>
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <label
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#E60000] has-[:focus-visible]:outline-offset-2 ${
                  occupationType === "Student"
                    ? "border-[#E60000] bg-[#FFF2F2] text-[#141518]"
                    : "border-[#CFD2D9] bg-white text-[#141518]"
                }`}
              >
                <input
                  type="radio"
                  name="occupationType"
                  value="Student"
                  checked={occupationType === "Student"}
                  onChange={() => setOccupationType("Student")}
                  className="sr-only"
                />
                <span>Student</span>
              </label>
              <label
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#E60000] has-[:focus-visible]:outline-offset-2 ${
                  occupationType === "Occupation"
                    ? "border-[#E60000] bg-[#FFF2F2] text-[#141518]"
                    : "border-[#CFD2D9] bg-white text-[#141518]"
                }`}
              >
                <input
                  type="radio"
                  name="occupationType"
                  value="Occupation"
                  checked={occupationType === "Occupation"}
                  onChange={() => setOccupationType("Occupation")}
                  className="sr-only"
                />
                <span>Working / Occupation</span>
              </label>
            </div>
          </fieldset>

          <div>
            <label
              htmlFor={occupationDetailId}
              className="mb-1.5 block text-sm font-semibold text-[#141518]"
            >
              {occupationType === "Student"
                ? "School / Institution"
                : occupationType === "Occupation"
                ? "Occupation / Profession"
                : "School or Occupation"}{" "}
              <span className="font-normal text-[#525660]">(optional)</span>
            </label>
            <input
              id={occupationDetailId}
              name="occupationDetail"
              type="text"
              maxLength={160}
              autoComplete="organization-title"
              enterKeyHint="next"
              value={occupationDetail}
              onChange={(e) => setOccupationDetail(e.target.value)}
              placeholder={
                occupationType === "Student"
                  ? "e.g. University of Lagos, Computer Science"
                  : "e.g. Nurse, Software Engineer, Business Owner"
              }
              className="glm-input"
            />
          </div>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#141518]">
              First time at GLM? <span className="text-[#E60000]" aria-hidden="true">*</span>
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <label
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#E60000] has-[:focus-visible]:outline-offset-2 ${
                  isFirstTime === "yes"
                    ? "border-[#E60000] bg-[#FFF2F2] text-[#141518]"
                    : "border-[#CFD2D9] bg-white text-[#141518]"
                }`}
              >
                <input
                  type="radio"
                  name="isFirstTime"
                  value="yes"
                  required
                  checked={isFirstTime === "yes"}
                  onChange={() => setIsFirstTime("yes")}
                  className="sr-only"
                />
                <span>Yes</span>
              </label>
              <label
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#E60000] has-[:focus-visible]:outline-offset-2 ${
                  isFirstTime === "no"
                    ? "border-[#E60000] bg-[#FFF2F2] text-[#141518]"
                    : "border-[#CFD2D9] bg-white text-[#141518]"
                }`}
              >
                <input
                  type="radio"
                  name="isFirstTime"
                  value="no"
                  required
                  checked={isFirstTime === "no"}
                  onChange={() => setIsFirstTime("no")}
                  className="sr-only"
                />
                <span>Visited before</span>
              </label>
            </div>
          </fieldset>

          <div>
            <label htmlFor={heardId} className="mb-1.5 block text-sm font-semibold text-[#141518]">
              How did you hear about us?{" "}
              <span className="font-normal text-[#525660]">(optional)</span>
            </label>
            <select
              id={heardId}
              name="heardAboutUs"
              value={heardAboutUs}
              onChange={(e) => setHeardAboutUs(e.target.value)}
              className="glm-select"
            >
              <option value="">Select an option</option>
              {HEARD_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-[#E4E5E9] bg-[#F7F7F8] p-4">
            <button
              type="button"
              aria-expanded={showPrayerField}
              aria-controls={prayerId}
              onClick={() => setShowPrayerField((prev) => !prev)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between text-left text-sm font-semibold text-[#141518]"
            >
              <span>Add a prayer request?</span>
              <span className="text-xs font-semibold text-[#B30000]">
                {showPrayerField ? "Hide" : "Add"}
              </span>
            </button>
            {showPrayerField && (
              <div className="mt-3">
                <label htmlFor={prayerId} className="visually-hidden">
                  Prayer request
                </label>
                <textarea
                  id={prayerId}
                  name="prayerRequest"
                  maxLength={1500}
                  value={prayerRequest}
                  onChange={(e) => setPrayerRequest(e.target.value)}
                  placeholder="Share anything we can pray with you about..."
                  className="glm-textarea"
                />
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E4E5E9] bg-[#FAFAFB] p-4">
            <div className="flex items-start gap-2.5 text-xs text-[#525660]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B30000]" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong className="font-semibold text-[#141518]">Private to GLM leaders.</strong>{" "}
                We use this only to welcome you. We never sell visitor details.
              </p>
            </div>
            <div className="mt-4 flex items-start gap-3">
              <input
                id={consentId}
                name="consentGiven"
                type="checkbox"
                required
                checked={consentGiven}
                onChange={(e) => {
                  setConsentGiven(e.target.checked);
                  e.target.classList.remove("user-invalid-fallback");
                }}
                data-error={`${consentId}-err`}
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-[#9CA1AD] accent-[#E60000]"
              />
              <div>
                <label htmlFor={consentId} className="block cursor-pointer text-sm font-medium text-[#141518]">
                  I consent to a welcome follow-up from {settings.ministryName}.{" "}
                  <span className="text-[#E60000]">*</span>
                </label>
                <p id={`${consentId}-err`} className="glm-error-msg">
                  Please confirm your consent to complete registration.
                </p>
              </div>
            </div>
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#991B1B]"
            >
              {serverError}
            </div>
          )}
        </div>
      </div>

      <div className="glm-app-dock">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E60000] px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-[#C40000] disabled:opacity-60"
        >
          <span>{submitting ? "Connecting..." : "Complete registration"}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="mt-2.5 flex items-center justify-center gap-4 text-xs font-medium text-[#525660]">
          <Link href="/discover" className="hover:text-[#141518]">
            Skip &amp; browse church info
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/discipleship/login" className="hover:text-[#141518]">
            Discipleship QR
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/admin" className="hover:text-[#141518]">
            Admin
          </Link>
        </div>
      </div>

      <div className="visually-hidden" aria-live="polite">
        {liveAnnouncement}
      </div>
    </form>
  );
}

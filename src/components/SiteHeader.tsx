import Link from "next/link";
import { GlmLogo } from "@/components/GlmLogo";
import { PrayerModalButton } from "@/components/PrayerModal";

export function SiteHeader({
  active = "home",
}: {
  active?: "home" | "register" | "discover" | "qr";
}) {
  const linkClass = (isActive: boolean) =>
    `inline-flex min-h-11 items-center rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? "bg-[#FFF2F2] text-[#B30000]"
        : "text-[#525660] hover:bg-[#F7F7F8] hover:text-[#141518]"
    }`;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E4E5E9] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="rounded-xl py-0.5">
          <GlmLogo />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/discover"
            aria-current={active === "discover" ? "page" : undefined}
            className={linkClass(active === "discover")}
          >
            Church Info
          </Link>
          <span className="hidden sm:inline-flex">
            <PrayerModalButton label="Prayer" variant="ghost" />
          </span>
          <Link
            href="/register"
            aria-current={active === "register" ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-full bg-[#E60000] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#C40000]"
          >
            I&apos;m New Here
          </Link>
        </nav>
      </div>
    </header>
  );
}


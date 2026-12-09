import Link from "next/link";
import type { PublicChurchSettings } from "@/lib/church-data";
import { GlmLogo } from "@/components/GlmLogo";

export function SiteFooter({ settings }: { settings: PublicChurchSettings }) {
  return (
    <footer className="no-print mt-auto border-t border-[#E4E5E9] bg-[#F7F7F8]">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <GlmLogo />
            <p className="mt-4 text-sm leading-relaxed text-[#525660]">
              {settings.addressLine}
            </p>
            <p className="mt-2 text-sm text-[#525660]">
              {settings.phone} · {settings.email}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#141518]">
              Explore
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-[#525660] hover:text-[#141518]">
                  Welcome Home
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-[#525660] hover:text-[#141518]">
                  First-Timer Registration
                </Link>
              </li>
              <li>
                <Link href="/discover" className="text-[#525660] hover:text-[#141518]">
                  About GLM &amp; Service Times
                </Link>
              </li>
              <li>
                <Link href="/discipleship/login" className="text-[#525660] hover:text-[#141518]">
                  Discipleship Unit QR Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#141518]">
              Connect &amp; Staff
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {settings.socialLinks.instagram && (
                <li>
                  <a
                    href={settings.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#525660] hover:text-[#141518]"
                  >
                    Instagram
                  </a>
                </li>
              )}
              {settings.socialLinks.facebook && (
                <li>
                  <a
                    href={settings.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#525660] hover:text-[#141518]"
                  >
                    Facebook
                  </a>
                </li>
              )}
              {settings.socialLinks.youtube && (
                <li>
                  <a
                    href={settings.socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#525660] hover:text-[#141518]"
                  >
                    YouTube
                  </a>
                </li>
              )}
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="font-semibold text-[#B30000] hover:underline"
                >
                  Admin Dashboard →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E4E5E9] pt-6 text-xs text-[#525660] flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.ministryName}. All rights reserved.</p>
          <p>GLM Connect — Digital First-Timer Experience</p>
        </div>
      </div>
    </footer>
  );
}


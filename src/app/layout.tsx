import type { Metadata, Viewport } from "next";
import { Geist_Mono, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { env } from "@/lib/env";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: "GLM Connect — Gospel Labour Ministry",
    template: "%s | GLM Connect",
  },
  description:
    "Scan the GLM Connect QR, register as a first-time visitor, and download recommended welcome messages — built as a mobile tool for Gospel Labour Ministry.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "GLM Connect",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: "GLM Connect — Gospel Labour Ministry",
    description:
      "Scan the QR, register in under a minute, and save recommended welcome messages.",
    type: "website",
    siteName: "GLM Connect",
  },
  twitter: {
    card: "summary_large_image",
    title: "GLM Connect — Welcome to Gospel Labour Ministry",
    description:
      "Digital welcome and connection experience for Gospel Labour Ministry visitors.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#E60000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${newsreader.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-dvh bg-white text-[#141518] antialiased">
        <a href="#main-content" className="skip-link visually-hidden">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

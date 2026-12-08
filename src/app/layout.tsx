import type { Metadata, Viewport } from "next";
import { Crimson_Text } from "next/font/google";
import { BottomActions } from "@/components/BottomActions";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { CANONICAL_ORIGIN, ORG_NAME } from "@/lib/site";
import "./globals.css";

const crimson = Crimson_Text({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-crimson",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_ORIGIN),
  title: {
    default: "Aesthetica Veda · Skin, Hair, Dental & Plastic Surgery Clinics in Bengaluru",
    template: "%s",
  },
  description:
    "Dermatology, hair, dentistry and plastic surgery clinics in Whitefield, HRBR Layout and Koramangala, Bengaluru. Request a consultation online.",
  applicationName: ORG_NAME,
  openGraph: { siteName: ORG_NAME, locale: "en_IN", type: "website" },
  formatDetection: { telephone: false },
  // Pre-launch: keep every page out of search until SITE_INDEXABLE=true (see README).
  robots: process.env.SITE_INDEXABLE === "true" ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#3F4633",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={crimson.variable}>
      <body className="flex min-h-dvh flex-col antialiased">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <BottomActions />
      </body>
    </html>
  );
}

import { Suspense } from "react";
import { origin } from "@/lib/site";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  applicationName: "WebSpark360",
  title: "Web Development & IT Services Company | WebSpark360",
  description:
    "WebSpark360 provides web development, mobile apps, custom software, AI automation and IT services for growing businesses across India.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icons/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Web Development & IT Services Company | WebSpark360",
    description:
      "WebSpark360 provides web development, mobile apps, custom software, AI automation and IT services for growing businesses across India.",
    type: "website",
    siteName: "WebSpark360",
    locale: "en_IN",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "WebSpark360 — Web Development & IT Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Web Development & IT Services Company | WebSpark360",
    description:
      "WebSpark360 provides web development, mobile apps, custom software, AI automation and IT services for growing businesses across India.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn(inter.variable, jakarta.variable, jetbrainsMono.variable, "font-sans")}
    >
      <body className="min-h-screen bg-canvas text-ink-950 antialiased">
        {children}
        <Suspense fallback={null}>
          <GoogleAnalytics />
        </Suspense>
      </body>
    </html>
  );
}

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
  title: "Web Development & IT Services Company | WebSpark360",
  description:
    "WebSpark360 provides web development, mobile apps, custom software, AI automation and IT services for growing businesses across India.",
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

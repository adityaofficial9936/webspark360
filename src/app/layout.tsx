import { origin } from "@/lib/site";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { cn } from "@/lib/utils";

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
  const id = process.env.NEXT_PUBLIC_GA_ID;
  const gaId = id && /^G-[A-Z0-9]+$/i.test(id) ? id : null;

  return (
    <html
      lang="en"
      className={cn(inter.variable, jakarta.variable, jetbrainsMono.variable, "font-sans")}
    >
      <body className="min-h-screen bg-canvas text-ink-950 antialiased">
        {children}
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}

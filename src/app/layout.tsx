import { origin } from "@/lib/site";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { cn } from "@/lib/utils";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: "WebSpark360 | Websites, Mobile Apps, Cloud & AI Solutions",
  description:
    "WebSpark360 builds high-impact websites, mobile apps, cloud services, and AI automation for growing businesses. Get a Free Quote today.",
  openGraph: {
    title: "WebSpark360 | Websites, Mobile Apps, Cloud & AI Solutions",
    description:
      "WebSpark360 builds high-impact websites, mobile apps, cloud services, and AI automation for growing businesses.",
    type: "website",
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
      <body className="min-h-screen bg-paper text-ink antialiased selection:bg-accent selection:text-paper">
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

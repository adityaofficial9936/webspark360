import { Suspense } from "react";
import { Campaign } from "@/components/forms/Campaign";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { PlayfulStudioProvider } from "@/components/studio/PlayfulStudioProvider";
import { publicLayoutData } from "@/lib/public-settings";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings, services } = await publicLayoutData();
  return (
    <PlayfulStudioProvider>
      <div id="top" className="flex min-h-screen flex-col bg-paper text-ink">
        <a className="sr-only focus:not-sr-only" href="#content">
          Skip to content
        </a>
        <Suspense fallback={null}>
          <Campaign />
        </Suspense>
        <Navbar services={services} />
        <main id="content" className="flex-1">
          {children}
        </main>
        <Footer settings={settings} services={services} />
        <WhatsAppButton number={settings.whatsapp} />
        <CookieConsent />
      </div>
    </PlayfulStudioProvider>
  );
}

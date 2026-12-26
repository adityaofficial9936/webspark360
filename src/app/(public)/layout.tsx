import { Suspense } from "react";
import { Campaign } from "@/components/forms/Campaign";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { FloatingSocials } from "@/components/layout/FloatingSocials";
import { LeadPopup } from "@/components/layout/LeadPopup";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { publicLayoutData } from "@/lib/public-settings";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings, contacts, brand, services, plans } = await publicLayoutData();
  return (
    <div className="flex min-h-screen flex-col">
      <a className="sr-only focus:not-sr-only" href="#content">
        Skip to content
      </a>
      <Suspense fallback={null}>
        <Campaign />
      </Suspense>
      <Navbar
        services={services}
        plans={plans}
        businessPhone={contacts.businessPhone}
        businessTelHref={contacts.businessTelHref}
      />
      <main id="content" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} contacts={contacts} brand={brand} services={services} />
      <WhatsAppButton number={contacts.businessWhatsapp} />
      <FloatingSocials profiles={brand.verifiedCompanyProfiles} />
      <LeadPopup />
      <CookieConsent />
    </div>
  );
}

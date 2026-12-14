import { Code2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FeedbackPreview } from "./FeedbackPreview";
import { prisma } from "@/lib/prisma";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { IconHolder } from "@/components/ui/icon-holder";
import { NeoTable } from "@/components/ui/table";
import { MarqueeStrip } from "@/components/sections/MarqueeStrip";
import { SquiggleUnderline } from "@/components/sections/SquiggleUnderline";
import { PricingCards } from "@/components/sections/PricingCards";

const COLORS = [
  { name: "ink", hex: "#111111", cls: "bg-ink text-cream" },
  { name: "coral", hex: "#E8694A", cls: "bg-coral text-ink" },
  { name: "coral-dark", hex: "#C94F32", cls: "bg-coral-dark text-white" },
  { name: "sun", hex: "#EBBD6C", cls: "bg-sun text-ink" },
  { name: "cream", hex: "#FFF7E6", cls: "bg-cream text-ink" },
  { name: "white", hex: "#FFFFFF", cls: "bg-white text-ink" },
  { name: "navy", hex: "#1E2A4A", cls: "bg-navy text-cream" },
];

export function generateMetadata() {
  return {
    ...{
      title: "Design system | WebSpark360",
      description:
        "WebSpark360 typography, colors and interactive component previews.",
      openGraph: {
        title: "WebSpark360 design system",
        description: "Brand and component preview",
      },
      robots: { index: false, follow: false },
    },
    alternates: { canonical: "/design-system" },
  };
}

export default async function DesignSystemPage() {
  const plans = await prisma.plan
    .findMany({ where: { isActive: true }, take: 3 })
    .catch(() => []);
  return (
    <div className="bg-cream py-12 sm:py-16 space-y-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-16">
        <header className="space-y-3">
          <Badge variant="sun">Design System</Badge>
          <h1 className="font-heading text-4xl font-bold sm:text-5xl">
            WebSpark360 <SquiggleUnderline>UI kit</SquiggleUnderline>
          </h1>
          <p className="max-w-2xl text-base text-ink/80">
            Internal preview of color tokens, typography, buttons, cards,
            inputs, badges, pricing cards, and tables.
          </p>
        </header>

        {/* Colors */}
        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-bold">Color Tokens</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {COLORS.map((c) => (
              <div
                key={c.name}
                className={`rounded-card border-2 border-ink p-4 shadow-hard ${c.cls}`}
              >
                <p className="font-heading text-sm font-bold">{c.name}</p>
                <p className="mt-1 font-mono text-xs">{c.hex}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-bold">
            Typography (Fredoka + Inter)
          </h2>
          <Card variant="white" className="space-y-3">
            <p className="font-heading text-4xl font-bold sm:text-5xl lg:text-[4rem]">
              Heading 1
            </p>
            <h2 className="font-heading text-4xl font-bold">
              Heading 2 — 36–44px
            </h2>
            <h3 className="font-heading text-2xl font-bold">
              Heading 3 — 24px
            </h3>
            <p className="text-base leading-relaxed">
              Body copy in Inter at 16px.
            </p>
            <p className="text-lg">Lead copy in Inter at 18px.</p>
          </Card>
        </section>

        {/* Buttons & Badges */}
        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-bold">
            Buttons, Badges &amp; Icon Holders
          </h2>
          <Card variant="white" className="flex flex-wrap items-center gap-4">
            <Button>
              <Sparkles className="h-4 w-4" /> Primary (Coral)
            </Button>
            <Button variant="secondary">Secondary (White)</Button>
            <Button variant="sun">Sun Accent</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="destructive">Delete</Button>
            <Button disabled>Disabled</Button>
            <Badge variant="sun">Most Popular</Badge>
            <Badge variant="coral">New</Badge>
            <IconHolder bg="sun">
              <Code2 className="h-5 w-5" />
            </IconHolder>
            <IconHolder bg="coral">
              <Sparkles className="h-5 w-5" />
            </IconHolder>
          </Card>
        </section>

        {/* Cards */}
        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-bold">Card Variants</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card variant="white">
              <h3 className="font-heading text-xl font-bold">White Card</h3>
              <p className="mt-2 text-sm">Default card.</p>
            </Card>
            <Card variant="cream">
              <h3 className="font-heading text-xl font-bold">Cream Card</h3>
              <p className="mt-2 text-sm">Soft neutral.</p>
            </Card>
            <Card variant="sun">
              <h3 className="font-heading text-xl font-bold">Sun Card</h3>
              <p className="mt-2 text-sm">Warm highlight.</p>
            </Card>
            <Card variant="coral" featured>
              <h3 className="font-heading text-xl font-bold">Coral Featured</h3>
              <p className="mt-2 text-sm">6px hard shadow.</p>
            </Card>
          </div>
        </section>

        {/* Inputs */}
        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-bold">
            Inputs &amp; Error State
          </h2>
          <Card
            variant="white"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2"
          >
            <Select label="Priority">
              <option>Normal</option>
              <option>High</option>
            </Select>
            <Textarea label="Notes" rows={3} placeholder="Add a note" />
            <Input label="Project Name" placeholder="WebSpark360 Redesign" />
            <Input
              label="Email Address"
              defaultValue="invalid-email"
              error="Please enter a valid email address."
            />
          </Card>
        </section>

        {/* Pricing */}
        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-bold">Pricing Cards</h2>
          {plans.length ? (
            <PricingCards plans={plans} />
          ) : (
            <Card variant="coral" featured className="max-w-sm space-y-4">
              <Badge variant="sun">Most Popular</Badge>
              <h3 className="text-2xl font-bold">Featured plan preview</h3>
              <p>Active plans will appear here when available.</p>
              <Button variant="secondary" disabled>
                Choose plan
              </Button>
            </Card>
          )}
        </section>
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Dialogs and notifications</h2>
          <FeedbackPreview />
        </section>

        {/* Table */}
        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-bold">Table</h2>
          <NeoTable
            headers={["Client", "Service", "Status"]}
            rows={[
              [
                "FinEdge India",
                "Website Development",
                <Badge key="1" variant="sun">
                  WON
                </Badge>,
              ],
              [
                "ScaleCart",
                "AI & Automation",
                <Badge key="2" variant="coral">
                  NEW
                </Badge>,
              ],
              [
                "CloudPulse",
                "Cloud Services",
                <Badge key="3" variant="cream">
                  CONTACTED
                </Badge>,
              ],
            ]}
          />
        </section>
      </div>

      <MarqueeStrip />
    </div>
  );
}

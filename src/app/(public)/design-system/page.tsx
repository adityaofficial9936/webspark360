import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { IconTileShowcase } from "@/components/sections/IconTileShowcase";

export const metadata: Metadata = {
  title: "Design System — Corporate IT | WebSpark360",
  robots: { index: false, follow: false },
};

const PALETTE = [
  { name: "bg", hex: "#FFFFFF", cls: "bg-bg text-text border-border" },
  { name: "bg-soft", hex: "#F5F8FC", cls: "bg-bg-soft text-text border-border" },
  { name: "text", hex: "#0F172A", cls: "bg-text text-white border-border" },
  { name: "muted", hex: "#64748B", cls: "bg-muted text-white border-border" },
  { name: "accent", hex: "#1B67B2", cls: "bg-accent text-white border-border" },
  { name: "accent-hover", hex: "#14528F", cls: "bg-accent-hover text-white border-border" },
  { name: "footer-bg", hex: "#0B1220", cls: "bg-footer-bg text-white border-white/10" },
  { name: "border", hex: "#E2E8F0", cls: "bg-border text-text border-border" },
];

export default function DesignSystemPage() {
  return (
    <div className="bg-bg text-text">
      <section className="border-b border-border bg-bg-soft py-14 lg:py-20">
        <div className="wrap space-y-4">
          <Badge>DESIGN SYSTEM · CORPORATE IT</Badge>
          <h1 className="headline text-text">
            WebSpark360 Corporate UI
          </h1>
          <p className="max-w-2xl text-base text-muted">
            White #FFFFFF, soft section #F5F8FC, text #0F172A, accent blue #1B67B2, 1px borders, soft shadows, Plus Jakarta Sans &amp; Inter.
          </p>
        </div>
      </section>

      <div className="wrap block-space">
        <section className="space-y-4">
          <SectionHeading eyebrow="TOKENS" title="Color Palette" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {PALETTE.map((c) => (
              <div key={c.name} className={`rounded-card border p-4 shadow-sm ${c.cls}`}>
                <p className="font-heading text-sm font-bold">{c.name}</p>
                <p className="mt-1 font-mono text-xs opacity-80">{c.hex}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeading eyebrow="TYPOGRAPHY" title="Type Scale" />
          <Card className="space-y-3">
            <h1 className="headline">H1 — Plus Jakarta Sans 800</h1>
            <h2 className="section-title">H2 — Plus Jakarta Sans 700</h2>
            <h3 className="font-heading text-xl font-bold">H3 — Card Heading</h3>
            <p className="text-base text-text">Body (Inter 16px / 1.6): Clean, readable corporate copy.</p>
            <p className="text-sm text-muted">Muted (#64748B): Secondary descriptions and captions.</p>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-5">
            <h3 className="font-heading text-xl font-bold">Buttons &amp; Hover Cards</h3>
            <div className="flex flex-wrap items-center gap-3">
              <Button>
                Contact Us <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost Link</Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Card hoverable>
                <p className="font-heading font-bold">Hover Card</p>
                <p className="mt-1 text-sm text-muted">Lifts 3px with blue border.</p>
              </Card>
              <Card variant="soft">
                <p className="font-heading font-bold">Soft Card</p>
                <p className="mt-1 text-sm text-muted">Uses #F5F8FC surface.</p>
              </Card>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="font-heading text-xl font-bold">Form Controls</h3>
            <Input label="Work Email" placeholder="hello@webspark360.com" />
            <Select label="Service Needed">
              <option>Website Development</option>
              <option>Mobile App Development</option>
            </Select>
            <Textarea label="Requirements" placeholder="Tell us about your project..." />
          </Card>
        </section>

        <section className="space-y-6">
          <SectionHeading eyebrow="INTERACTION" title="IconTile Variants & Animations" />
          <IconTileShowcase />
        </section>
      </div>
    </div>
  );
}

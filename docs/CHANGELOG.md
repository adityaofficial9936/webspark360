# Changelog

## Precision Warm Design System (Prompts 1–5) · 14 December 2026
- **Tokens & Typography:** Replaced neo-brutalist `2px` outlines, `shadow-hard*`, and `Fredoka` with **Precision Warm** (`ink-950`, `navy-900`, `canvas`, `surface`, `subtle`, `border`, `coral-500/600/700`, `sun-400`), `1px` hairlines, soft layered shadows (`shadow-sm`/`md`/`lg`), `Plus Jakarta Sans` (700/800), `Inter` (400/500/600), and `JetBrains Mono`.
- **Shared Components:** Rebuilt `Button`, `Card`, `Badge`, `Input`/`Textarea`/`Select`, `NeoTable`, `SectionHeading`, `GridBackground`, `ProductMock`, `TechTags`, `Navbar` (transparent over dark hero, frosted canvas on scroll, 2-column Services mega-menu), `Footer`, and `WhatsAppButton` (hides on footer overlap).
- **Home & Inner Pages:** Rebuilt Home with dark `ink-950` Hero, 8-service white bento grid, `navy-900` Why WebSpark360 panel, 4-step Process timeline, `subtle` Plans preview (`Professional` dark + `Most Popular`), 6-item FAQ, and `ink-950` Final CTA; updated `Contact` info panel and `AdminSidebar` / `PortalSidebar` to `ink-950`.

## 2026-12-16 — Services Single Source of Truth, Mega Menu & `/services` Showcase
- Added `src/config/services.ts` (and `config/services.ts` re-export) as the single source of truth for all 9 services.
- Rebuilt the **Services** mega-menu in `Navbar.tsx` with 3 grouped columns, an **Explore all services** card, keyboard arrow/Esc navigation, and mobile accordion CTA.
- Built the `/services` showcase page with a `rounded-[32px]` header, sticky scrollspy nav, alternating `ServiceShowcase` rows, Process strip, Plans teaser, Final CTA, and `ItemList` JSON-LD.
- Added `ServiceImage` with a soft navy-to-blue gradient fallback and `config/services.ts` fallback on `/services/[slug]`.

## 2026-12-16 (Part 1 & Part 3) — Text-First Mega Menus, Plans Panel & Service Image Pipeline
- Built reusable text-first `<MegaPanel>` (`SERVICES & SOLUTIONS`, `ALL PLANS` with live DB prices, `COMPANY`, `INDUSTRIES`, `RESOURCES`) and mobile accordions with underlined `EXPLORE ...` links.
- Added `/pricing` scroll-margin anchors (`#starter`, `#professional`, `#premium`, `#elite`, `#add-ons`, `#care-plans`, `#finder`) and hash-based activation on `PlanStage` and `PricingTabs`.
- Added `scripts/optimize-images.mjs` (`npm run images:optimize`) using `sharp` to convert `public/images/services-source/` to `1600x1200` / `1920x1080` WebP under 200 KB in `public/images/services/`.
- Wired `<ServiceImage />` across Home services cards, `/services`, and `/services/[slug]` with `#F3F6FB` blur placeholder, navy-to-blue gradient + icon/title fallback, and dev-only `/dev/images` QA page.

## 2026-12-16 (IconTile & Card Hover Polish)
- Created reusable `<IconTile />` (`src/components/ui/IconTile.tsx`) and CSS SVG animations (`draw-check`, `flash`, `pulse`, `lift`, `spin-slow`, `icon-tile-ring`) with `prefers-reduced-motion` color-only fallback.
- Fixed `<Card hoverable>` in `src/components/ui/card.tsx` to use `group/card`, `h-full`, `translateY(-2px)`, primary-tint border color, and subtle glow ring without layout shift.
- Applied `<IconTile />` across Why WebSpark360, AI & Automation, Industries, Services (Home & `/services`), StatsRow, Process steps, Footer contact rows, Plan spec tiles (color-only hover fill), and `/design-system`.

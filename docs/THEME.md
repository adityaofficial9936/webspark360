# WebSpark360 Visual Theme Guide

## Style Direction
**Soft Neo-Brutalism**: friendly, bold, playful, and trustworthy.
- Thick `2px solid #111111` (`border-ink`) outlines.
- Hard offset shadows (`shadow-hard`: `4px 4px 0 #111111`, `shadow-hard-lg`: `6px 6px 0 #111111`).
- Rounded corners (`12px` for inputs/buttons, `16–20px` for cards).
- Flat colors only—no heavy gradients, no glassmorphism.

## Color Tokens
- `ink`: `#111111` (text, borders, shadows)
- `coral`: `#E8694A` (primary CTA fill—always pair with `ink` text)
- `coral-dark`: `#C94F32` (error text / dark coral accent)
- `sun`: `#EBBD6C` (hero & accent highlights—pair with `ink` text)
- `cream`: `#FFF7E6` (page background)
- `white`: `#FFFFFF` (cards, inputs)
- `navy`: `#1E2A4A` (footer & dark sections)

## Typography
- **Headings:** `Fredoka` (`font-heading`)
- **Body & UI:** `Inter` (`font-sans`)
- **Motion:** Under 400ms, respects `prefers-reduced-motion`.

## Shared layout
Use cream navigation, an ink footer, a coral quote action and a sun WhatsApp button.
Use 44px minimum controls and visible keyboard focus. Keep the preview at /design-system out of search results.
Use Fredoka bold at 36px on mobile and 48–64px on desktop for primary headings, 36–44px for section headings and 24px for subheadings. Use Inter at 16–18px for body copy.
Use the supplied logo without cropping. Reserve the cursor, sparks, marquee and squiggles for public pages. Keep admin and client interfaces quiet with compact tables and minimal shadows.

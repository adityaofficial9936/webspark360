# WebSpark360 Visual Theme — Precision Warm

## Style Direction
Enterprise-tech clarity (Stripe / Linear / Vercel caliber) with WebSpark360's warm brand signature.
- **Borders:** `1px solid #E7E3DA` on light surfaces; `1px solid rgba(255,255,255,0.10)` on dark surfaces. **No 2px+ outlines or hard offset shadows.**
- **Shadows:** Soft layered depth (`shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-coral-glow`).
- **Color Ratio:** ~70% `canvas`/`surface`, ~20% `ink-950`/`navy-900`, ~8% `coral`, ~2% `sun-400`. Yellow is never a section background.

## Color Tokens
- `ink-950`: `#0A0E1A` (dark hero, footer, primary text)
- `navy-900`: `#0F1629` (dark cards & panels)
- `canvas`: `#FAF8F4` (warm off-white page background)
- `surface`: `#FFFFFF` (cards, inputs)
- `subtle`: `#F3F0E9` (soft secondary surface)
- `border`: `#E7E3DA` (1px light hairline)
- `border-dark`: `rgba(255,255,255,0.10)` (1px dark hairline)
- `muted`: `#5B6475` (secondary text)
- `coral-500`: `#E8694A` (primary CTA fill with `ink-950` text)
- `coral-600`: `#D9552F` (primary CTA hover)
- `coral-700`: `#C84A28` (coral text & links on light, WCAG AA 4.7:1)
- `sun-400`: `#EBBD6C` (tiny highlights only)
- `success`: `#16A34A` | `danger`: `#DC2626`

## Typography
- **Headings:** `Plus Jakarta Sans` (700/800)
- **Body:** `Inter` (400/500/600, 17px/28px)
- **Mono:** `JetBrains Mono` (12px uppercase tracking `0.08em` for labels, IDs, tech tags)

## Pricing Stage (`PlanStage`)
- **Frame:** `rounded-[24px]`, `1px` border (`--border`), subtle `--bg-soft/70` background with a `20px` dot grid, `24px` padding.
- **Cards:** Equal-height compact cards (`~540–580px` desktop), single hairline divider above the concise 6-bullet checklist, 3 equal `64px` spec tiles (`DAYS`, `DAYS SUPPORT`, `REVISIONS`), and a pinned primary CTA.
- **Single Active Focus:** Only one plan is active at a time (`activeIndex`, defaulting to `Professional`), receiving the `--primary` glow, radial halo, `scale(1.03)`, and a `2px` top progress bar (`3500ms`). Inactive cards dim (`opacity: 0.75`, `scale(0.97)`).
- **Auto-advance & Controls:** Advances every `3.5s` on desktop/tablet, pauses on hover/focus/hidden tab/out-of-viewport (resumes `1.2s` after pointer leave), supports Left/Right arrow keys and the segmented plan tabs below, and disables auto-advance on `<768px` (82% width scroll-snap carousel) and `prefers-reduced-motion`.

## Hero Slider (`Hero`)
- **Transition:** Infinite `5.5s` horizontal slide transition with no prev/next arrow buttons; first slide renders visible at SSR with a fixed `min-height`.
- **Progress Indicators:** Thin segment bars below the hero content fill left-to-right over `5.5s` (`--primary` fill).
- **Pause & Reduced Motion:** Pauses on hover, keyboard focus, and hidden browser tab (`visibilitychange`), resuming `1s` after pointer leave. Under `prefers-reduced-motion`, switches to an `8s` opacity crossfade.

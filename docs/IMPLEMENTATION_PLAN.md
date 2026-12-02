# Implementation Plan

Status legend: ✅ done · 🟡 partial / documented limitation · ⬜ not started

| Phase | Scope | Status |
|---|---|---|
| 01 Reference analysis | Frame extraction, analysis, timeline, design system | ✅ |
| 02 Foundation | Vite + React 19 + TS strict + Tailwind 4, ESLint/Prettier, types, data, config, stores, pricing engine | ✅ |
| 03 Cinematic homepage | Preloader, nav, hero 3D assembly, signature carousel + detail, promo showcase | ✅ |
| 04 Menu | Category tabs, product cards, quick view, add to cart, toasts, bag badge | ✅ |
| 05 Breakdown & story | Scroll-driven exploded burger with callouts, brand story, transition typography | ✅ |
| 06 Burger builder | Ingredient registry, rules, 3D stacking engine, modes, pricing, summary, cart integration, edit from cart | ✅ |
| 07 Checkout & delivery | Cart drawer, checkout form, WhatsApp message, COD preparation, copy fallback, delivery animation, footer | ✅ |
| 08 Mobile | Layouts checked at 390×844 and 1440×900, touch targets, reduced particles, DPR caps. Other widths not individually screenshotted. | 🟡 |
| 09 QA | 43 Vitest unit tests, 18 Playwright e2e runs (desktop + mobile), manual screenshot comparison. No Lighthouse / Core Web Vitals measurement yet. | 🟡 |
| 10 Deployment prep | `vercel.json`, docs, business configuration guide. Not deployed (needs owner approval). | ✅ |

## Key decisions
1. **Procedural 3D instead of photoreal models.** No licensed GLB food models were supplied, and inventing download links is not allowed. Every ingredient is generated in code (`src/components/three/geometry.ts`, `materials.ts`, `IngredientMesh.tsx`) with procedurally generated textures. Swapping in GLB models later only requires a new renderer for the ingredient's `visual.kind`; the stacking engine and data model stay unchanged.
2. **Pre-rendered product images from the same 3D code.** Carousel, menu and promo images are rendered offline from the procedural burgers (`npm run render:products` → `public/images/`). This keeps the page to three WebGL canvases (hero, breakdown, builder) and makes images match the 3D builder exactly.
3. **Three lazy canvases, paused off-screen.** Each 3D scene is code-split with `React.lazy`, only mounted near the viewport and stops rendering when not visible.
4. **Integer minor units (paisa)** for all money. One pricing module is used by builder, cart, checkout and WhatsApp message so totals can never disagree.
5. **Frontend-only ordering.** Orders are never "placed"; the WhatsApp message is prepared and the customer sends it. Service interfaces (`src/services/`) isolate this so a backend can replace it later.
6. **No invented business data.** Contact details, hours, delivery zones/fees and prices are editable placeholders/demo values in `src/config/` and `src/data/`.

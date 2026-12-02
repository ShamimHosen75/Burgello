# Burgello: notes for AI assistants

Vite + React 19 + TypeScript (strict) + Tailwind 4 + three.js/R3F + GSAP. Frontend only.

## Commands

- `npm run dev` · `npm run build` · `npm run typecheck` · `npm run lint` · `npm test`
- `npm run e2e` runs Playwright against `npm run preview`; build first. Always pass
  `--trace off` (already in the script).
- `npm run render:products [filter]` re-renders product images; needs `npm run dev` running.

## Rules that matter

- **Never invent business data.** No phone numbers, addresses, hours, ratings, reviews,
  delivery times, order counts, discounts or stock claims. Placeholders live in
  `src/config/` and stay empty until the owner provides them.
- **Never claim an order was placed or confirmed.** Checkout only prepares a WhatsApp
  message. The status copy is fixed: "Your order details are ready. Please send your
  WhatsApp message to request order confirmation."
- **Don't persist checkout details** (name, phone, address) to storage.
- **Money is integer paisa.** Use `utils/pricing.ts` and `utils/money.ts`; never compute
  totals elsewhere.
- **3D is procedural and must be described that way.** Don't call it photoreal.
- **Product photos are Unsplash stock photos** (`src/data/photos.ts`), credited in
  `docs/ASSET_LICENSES.md`. Only add photos that are free under the Unsplash License
  (not Unsplash+), and never present them as the restaurant's own dishes.
- **Don't redesign the supplied logo or favicon** (`brand-source/`).
- **One owner per animated value:** GSAP writes refs, R3F `useFrame` owns Three.js
  transforms. Wrap GSAP in `useGsap` so it is cleaned up.
- Keep three.js out of the initial bundle: only import it from `src/scenes/` and
  `src/components/three/` (loaded lazily through `SceneCanvas`).
- No backend, auth, database or payment gateway unless the owner asks.
- `references/` (frames from the reference video) is git-ignored; never commit it.

## Where things are

See `docs/PROJECT_ARCHITECTURE.md`. Business config: `docs/PRODUCT_CONFIGURATION.md`.
Builder internals: `docs/BURGER_BUILDER_GUIDE.md`.

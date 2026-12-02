# Burgello

An immersive 3D burger storefront: a cinematic, scroll-driven homepage, a signature
burger carousel, a menu with a persistent bag, an interactive 3D burger builder with
live pricing, and a Cash on Delivery checkout that prepares a WhatsApp order message.

Frontend only. There is no backend, database, login or payment gateway.

> **Before going live**, the owner must supply real business details. Prices, delivery
> zones and fees are demonstration values, the WhatsApp number is empty, and contact
> details show "To be announced". See [Business configuration](#business-configuration).

## Stack

| Area | Choice |
| --- | --- |
| App | Vite 8, React 19, TypeScript (strict) |
| Styling | Tailwind CSS 4 with design tokens in `src/styles/index.css` |
| 3D | three.js 0.187, @react-three/fiber 9, @react-three/drei 10 |
| Motion | GSAP 3 + ScrollTrigger |
| State | zustand (bag persisted to `localStorage`) |
| Forms | react-hook-form + zod |
| Tests | Vitest + Testing Library, Playwright |

## Getting started

Requires Node 20.19+ or 22.12+ (tested on Node 22.23).

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Type-check and production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` / `npm run lint` / `npm run format` | Code quality |
| `npm test` | Unit tests (Vitest) |
| `npm run e2e` | End-to-end tests (Playwright, runs against `npm run preview`; build first) |
| `npm run render:products [filter]` | Re-render product/ingredient images from the 3D code (dev server must be running) |

Add `?nowebgl` to the URL to preview the non-WebGL fallback.

## About the images and 3D

- **Photos:** the hero, signature carousel, promo, menu and story use real food photos
  from Unsplash (free licence), hotlinked from `images.unsplash.com` and listed in
  `src/data/photos.ts`. They are illustrative stock photos, not Burgello's own dishes;
  swap in the restaurant's photography when it exists.
- **3D:** the burger builder and the ingredient breakdown use **procedural** 3D burgers
  built in code. They are stylised, not photoreal scans or licensed models. See
[docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md) and
[docs/BURGER_BUILDER_GUIDE.md](docs/BURGER_BUILDER_GUIDE.md) for how to swap in real
GLB models later.

## Business configuration

| What | Where |
| --- | --- |
| WhatsApp number, phone, email, address, hours, social links, analytics IDs | `src/config/store.ts` |
| Delivery zones and fees | `src/config/shipping.ts` |
| Products, prices, descriptions | `src/data/products.ts`, recipes in `src/data/recipes.ts` |
| Product photos | `src/data/photos.ts` (photo per product in `products.ts`) |
| Builder ingredients, prices, limits | `src/data/ingredients.ts`, `src/data/categories.ts` |
| Brand name, tagline, SEO | `src/config/brand.ts`, `index.html` |

Until `whatsappNumber` is set (digits only, international format, e.g. `8801XXXXXXXXX`)
checkout offers only "Copy message" and shows a warning. Details:
[docs/PRODUCT_CONFIGURATION.md](docs/PRODUCT_CONFIGURATION.md),
[docs/ORDER_WORKFLOW.md](docs/ORDER_WORKFLOW.md).

## Documentation

- [Project architecture](docs/PROJECT_ARCHITECTURE.md)
- [Burger builder guide](docs/BURGER_BUILDER_GUIDE.md)
- [Product configuration](docs/PRODUCT_CONFIGURATION.md)
- [Order workflow](docs/ORDER_WORKFLOW.md)
- [Design system](docs/DESIGN_SYSTEM.md) · [Animation timeline](docs/ANIMATION_TIMELINE.md)
- [Reference analysis](docs/REFERENCE_ANALYSIS.md) · [Visual comparison](docs/VISUAL_COMPARISON.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md) · [QA report](docs/QA_REPORT.md)
- [Asset licences](docs/ASSET_LICENSES.md) · [Deployment guide](docs/DEPLOYMENT_GUIDE.md)

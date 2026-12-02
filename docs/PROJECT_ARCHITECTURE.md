# Project architecture

Single-page Vite + React app. Everything runs in the browser; there is no server code.

## Folder map

```
src/
  App.tsx              Page assembly: layout chrome + sections in scroll order
  main.tsx             Entry point
  sections/            One file per homepage section (Hero, SignatureCollection, BurgerMenu,
                       IngredientBreakdown, BrandStory, CinematicTransition, BurgerBuilder,
                       PromotionalShowcase, Delivery, Footer)
  components/
    ui/                Buttons, Logo, Headline, Img, Dialog, QuantityStepper, Toaster
    layout/            Preloader, Navbar, ConsentBanner
    product/           ProductCard, QuickView, useAddToCart
    burger-builder/    IngredientCard, FallbackStack, OrderSummary
    cart/              CartDrawer
    checkout/          CheckoutDialog, checkoutSchema (zod)
    three/             Procedural 3D: noise, textures, geometry, materials, IngredientMesh,
                       BurgerStack (stacking engine), FoodStudio (lights), SceneCanvas
  scenes/              The three WebGL scenes (HeroScene, BreakdownScene, BuilderScene)
  stores/              zustand: cartStore (persisted), builderStore, uiStore
  data/                Products, recipes, ingredients, categories, breakdown labels
  config/              Brand, store/contact, shipping zones, navigation
  services/            orderService (WhatsApp message), analytics (consent-gated)
  utils/               money, pricing, builderRules, stackLayout
  hooks/               reduced motion, media queries, in-view, WebGL support, focus trap
  animations/          useGsap hook and reusable GSAP presets
  render/              Dev-only render studio used to produce product images
  styles/index.css     Tailwind 4 theme tokens, component classes, keyframes
tests/unit             Vitest
tests/e2e              Playwright
scripts/               Image rendering and WebP conversion
```

## Data flow

```
data/ingredients + data/recipes ──► utils/builderRules (validation)
                                 ──► utils/stackLayout  (layer list) ──► BurgerStack (3D)
                                 ──► utils/pricing      (totals)    ──► builder UI, cart, checkout, message
stores/cartStore ──persist(localStorage: product ids, configs, quantities only)──► rehydrated + zod-validated
```

- **One pricing module.** Builder, cart, checkout and the WhatsApp message all call
  `utils/pricing.ts`, so totals cannot disagree. Money is integer paisa (৳1 = 100).
- **The 3D stack is derived, never edited directly.** `buildStack(config)` returns layers
  with stable keys; `BurgerStack` damps each layer towards its target every frame. Rapid
  add/remove cannot desync the visual from the configuration.
- **Persisted bag is re-priced on load.** Only ids, configs and quantities are stored;
  names and prices come from current data, and unknown ids are dropped.
- **Checkout details are not persisted.** Name, phone and address live only in the form.

## Rendering and performance

- Three WebGL canvases (hero, breakdown, builder), each `React.lazy` loaded. `SceneCanvas`
  mounts a canvas only near the viewport, sets `frameloop="never"` when off-screen, caps
  DPR at 1.75 with `AdaptiveDpr`, and wraps the scene in an error boundary that shows a
  static image fallback.
- three.js and the R3F stack sit in their own chunk (`three-*.js`, ~270 kB gzip) that is
  not on the initial critical path. React + app code + GSAP load first.
- No WebGL (or `?nowebgl`): every 3D area shows pre-rendered images; the builder uses a
  layered image stack (`FallbackStack`) and stays fully usable.
- Reduced motion: preloader, hero assembly, particles and scroll scrubbing are skipped;
  content is shown in its final state.

## Animation ownership

Smooth wheel scrolling (Lenis, `animations/smoothScroll.ts`) runs on desktop only, off for reduced
motion and touch. It is ticked by GSAP and calls `ScrollTrigger.update`; dialogs pause it, and
scrollable panels carry `data-lenis-prevent`. Use `scrollToElement()` instead of `scrollIntoView`.

GSAP owns DOM motion and scroll progress. For 3D, GSAP writes plain numbers into refs
(e.g. scroll progress, explode amount) and the R3F `useFrame` loop reads them and owns
every Three.js transform. Nothing is animated by both. All GSAP work runs inside
`useGsap` (a `gsap.context` scoped to the section) so it is cleaned up on unmount.

## Extending

- **Backend ordering:** implement `OrderChannel` in `services/orderService.ts`.
- **Real 3D models:** see [BURGER_BUILDER_GUIDE.md](BURGER_BUILDER_GUIDE.md#using-real-3d-models).
- **Analytics:** set IDs in `config/store.ts`; events only fire after consent.

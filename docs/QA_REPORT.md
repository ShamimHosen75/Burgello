# QA report

Date: 2 Dec 2026. Environment: Linux container, Node 22.23, headless Chromium (Playwright
1.63, SwiftShader software WebGL). Only results that were actually run are listed.

## Automated checks

| Check | Command | Result |
| --- | --- | --- |
| Type check | `npm run typecheck` | Pass, 0 errors (TS strict, `noUncheckedIndexedAccess`) |
| Lint | `npm run lint` | Pass, 0 warnings |
| Formatting | `npx prettier --check` | Pass after `prettier --write` |
| Unit tests | `npm test` | **43 / 43 pass** across 6 files |
| End-to-end | `npm run e2e` (against `npm run preview`) | **20 / 20 pass** (10 tests × desktop 1440×900 and Pixel 7) |
| Production build | `npm run build` | Pass |

### Unit test coverage (by area)

- `pricing.test.ts`: config pricing, line subtotals, cart totals with known/unknown delivery fee.
- `builderRules.test.ts`: per-ingredient and per-category limits, double patty weight,
  max stack height, bun swap, extras not stacked, stable config keys, sanitising bad configs.
- `stackLayout.test.ts`: layer order, patty/cheese interleaving, stable keys, heights.
- `cartStore.test.ts`: add/merge/remove/quantities, unknown products rejected, custom burger
  snapshot and in-place replace, invalid persisted data dropped, only ids/configs/quantities
  persisted (no prices or personal data).
- `orderService.test.ts`: message template fields, custom burger groups, "To Be
  Confirmed" delivery, URL encoding, `null` WhatsApp URL when unconfigured.
- `checkoutSchema.test.ts`: required fields, Bangladeshi phone formats.

### End-to-end scenarios

Hero/SEO basics and footer year · signature carousel advances · add from menu updates
bag badge and drawer · menu shows 8 items, "See all items" reveals all 17 and "Show fewer" collapses · bag persists across reload · builder: add a patty, price changes,
add custom burger to bag · checkout: validation errors, message contains every field and
"Cash on Delivery", status copy is the required sentence, no "order confirmed" text, no
WhatsApp button while unconfigured, copy button present · no horizontal scroll after
scrolling every section · `?nowebgl` renders no canvas and the builder still works ·
reduced-motion context renders.

## Bundle (production build, gzip)

| Chunk | Size | Loaded |
| --- | --- | --- |
| `index` (app code) | ~80 kB | Initially |
| `react` (+ react-dom) | ~68 kB | Initially |
| `gsap` (+ ScrollTrigger) | ~45 kB | Initially |
| `three` (three.js, R3F, drei) | ~270 kB | Only when a 3D scene nears the viewport |
| Scenes + studio | ~12 kB | With `three` |
| CSS | ~11 kB | Initially |

The `three` chunk was previously preloaded on first paint; it is now split out of the
critical path (see `vite.config.ts`).

## Manual checks

- Screenshots of every section at 1440×900 and 390×844 reviewed (see
  [VISUAL_COMPARISON.md](VISUAL_COMPARISON.md)). Issues found and fixed during this pass:
  mobile builder overflow, hero text/burger overlap on mobile, breakdown labels not
  showing, delivery scooter wheels drifting, footer logo overflow, cropped breakdown
  fallback image, mobile "Add to cart" bar looking enabled for an empty burger.
- Keyboard: dialogs (bag, checkout, quick view, support) trap focus and close on Escape;
  carousel responds to arrow keys; all icon buttons have labels.
- Screen reader semantics reviewed in code (labels, `aria-live` status, `role="alert"`
  for form errors, `aria-invalid`); not tested with a real screen reader.

- Responsive pass (motion update): every section screenshotted at 360×740, 390×844, 768×1024,
  1024×768, 1440×900 and 1920×1080, plus a script that flags any element wider than the viewport
  (none found). Fixed: hero overlapping the burger on portrait tablets (now stacks unless the
  screen is landscape), hero burger below the fold on small phones, nav links wrapping at 1024 px,
  delivery house cropped on phones, cramped delivery steps at 768 px, builder bun too large on
  phones, wider container on 1800 px+ screens.
- Smooth scrolling checked in headless Chromium: wheel input eases over ~0.5 s and anchor links
  land under the navbar.

## Not measured / not done

- **Lighthouse and Core Web Vitals were not measured.** Software WebGL in this container
  would not give meaningful numbers. Run Lighthouse on a Vercel preview with a real device.
- No automated accessibility scan (axe) yet.
- No testing on physical iOS / Android devices or Safari/Firefox engines. Motion pacing was tuned
  by eye against the reference in software WebGL; it should be judged on a real GPU too.
- WhatsApp hand-off is untested end to end because no business number is configured.

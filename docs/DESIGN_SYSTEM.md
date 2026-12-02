# Design System

Tokens live in `src/styles/index.css` (`@theme` block, Tailwind v4) and are mirrored in `src/config/brand.ts` for use inside Three.js.

## Colour

| Token | Hex | Use |
|---|---|---|
| `charcoal` (bg) | `#19110D` | Page background |
| `grill` | `#2B1B14` | Cards, raised surfaces |
| `espresso` | `#100B08` | Deepest background, footer, canvas clear colour |
| `flame` | `#F4511E` | Primary brand accent, primary CTA, active nav |
| `cheese` | `#FFB52E` | Secondary accent, headline accent words, prices |
| `cream` | `#FFF0D5` | Primary text |
| `lettuce` | `#7EB544` | Success / "added" states, fresh-ingredient highlights |
| `taupe` | `#B9A79A` | Muted text |
| `ember` (border) | `#483126` | Borders, dividers |

Contrast: cream on charcoal ≈ 16:1, taupe on charcoal ≈ 8:1, charcoal on cheese ≈ 11:1, cream on flame ≈ 3.4:1 (used only for ≥ 16 px bold button labels; small text on flame uses charcoal).

Backgrounds use a single warm radial glow (`flame` → transparent, 10–18% opacity) behind products; no random gradients, no neon, no glassmorphism except a subtle blur on the sticky nav.

## Typography

| Role | Family | Weight | Size (clamp) | Line height |
|---|---|---|---|---|
| Display XL (hero) | Unbounded | 800 | `clamp(2.6rem, 6.4vw, 6.2rem)` | 0.95 |
| Display L (section) | Bricolage Grotesque | 800 | `clamp(2.2rem, 5vw, 4.6rem)` | 0.95 |
| Display M (cards/product) | Bricolage Grotesque | 700 | `clamp(1.5rem, 2.4vw, 2.2rem)` | 1.05 |
| Eyebrow | Manrope | 700, uppercase, `0.28em` tracking | 0.72rem | 1 |
| Body | Manrope | 400/500 | 1rem (0.95 on mobile) | 1.6 |
| UI / buttons | Manrope | 700 | 0.85–0.95rem | 1 |

Headline pattern: cream words + one accent line in `cheese` (or `flame`), ending with a period, as in the reference's two-tone style.

## Shape & spacing
- Radius: 10 px (buttons/chips), 18 px (cards), 28 px (large panels). Pills only for CTAs.
- Spacing scale: Tailwind default (4 px base). Section padding `py-24 md:py-32`; content max width 1240 px; side gutter 20 px mobile / 32 px desktop.
- Borders: 1 px `ember` at 60–100% opacity.
- Shadows: soft, warm (`0 30px 80px -30px rgb(244 81 30 / 0.35)`) only on hover/active.

## Components
- **Button**: `primary` (flame bg, cream text), `accent` (cheese bg, charcoal text), `ghost` (border ember, cream text), `icon`. Min hit area 44×44.
- **Chip**: small rounded label (ingredient highlights, categories).
- **Card**: grill background, ember border, image area with radial glow.
- **Drawer**: right side on ≥ 768 px, bottom sheet on mobile.
- **Toast**: bottom-right desktop, bottom-centre mobile, with optional action.

## Motion tokens
- Ease: `power3.out` (enter), `power2.inOut` (move), `back.out(1.6)` (badges).
- Durations: 0.2 s (hover), 0.45 s (UI), 0.7 s (section reveal), 1.2 s+ (cinematic).
- Stagger: 0.06 s words, 0.08 s cards.

## Logo usage
- Supplied logo has a white background and black wordmark. It is never recoloured or redrawn.
- On dark surfaces: the burger-B mark (background removed) is used alone, or the full logo is placed on a `cream` badge.
- Files: `public/branding/mark.*`, `logo.*`, `wordmark.*`, favicons, `og-image.jpg`. Originals in `brand-source/`.

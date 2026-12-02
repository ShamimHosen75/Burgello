# Asset licences and provenance

No third-party food photography, stock images, 3D models, HDRIs or icons beyond the
open-source libraries listed below are used.

| Asset | Source | Licence / status |
| --- | --- | --- |
| Burgello logo, burger "B" mark | Supplied by the owner (`brand-source/logo-original.png`, `favicon-original.png`) | Owner's brand. Derived files in `public/branding/` are only background-removed, cropped and resized; the artwork is unchanged. |
| Favicons, apple-touch icon, PWA icons, `og-image.jpg` | Generated from the owner's mark/logo | Owner's brand |
| 3D burgers and ingredients | Procedural geometry and canvas textures written for this project (`src/components/three/`) | Original work in this repo |
| Product, ingredient, layer, side and hero images in `public/images/` | Offline renders of the same procedural 3D code (`npm run render:products`) | Original work in this repo |
| Delivery scene (skyline, road, scooter) | Inline SVG drawn for this project (`src/sections/Delivery.tsx`) | Original work in this repo |
| Lighting | drei `Environment` with code-defined `Lightformer`s; no HDRI file is downloaded | — |
| Fonts | Bricolage Grotesque, Unbounded, Manrope, Noto Sans Bengali (৳ glyph only), via Google Fonts | SIL Open Font License 1.1 |
| Icons | lucide-react | ISC |
| Libraries | React, three.js, @react-three/fiber, drei, GSAP, zustand, zod, react-hook-form, Tailwind CSS | MIT / ISC; GSAP under its standard "no charge" licence (free for commercial use since 3.13) |

## The reference video

The supplied screen recording (`Feed _ LinkedIn.mp4`) was used only to study layout,
section order and motion. Extracted frames are kept out of the repository
(`references/` is git-ignored) because they show another brand's name and assets.
No code, images, copy or brand elements from it are reused. See
[REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md).

## Honesty notes

- The 3D food is stylised and procedural. It is not a photoreal scan and should not be
  described as one.
- No model download links exist; `modelPath` is `null` for every product and ingredient.
- If real photography or licensed GLB models are added later, record their source and
  licence in this table.

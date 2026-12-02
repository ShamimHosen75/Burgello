# Asset licences and provenance

Food photos come from Unsplash under the Unsplash License. No other third-party
images, 3D models, HDRIs or icons are used beyond the open-source libraries below.

| Asset | Source | Licence / status |
| --- | --- | --- |
| Burgello logo, burger "B" mark | Supplied by the owner (`brand-source/logo-original.png`, `favicon-original.png`) | Owner's brand. Derived files in `public/branding/` are only background-removed, cropped and resized; the artwork is unchanged. |
| Favicons, apple-touch icon, PWA icons, `og-image.jpg` | Generated from the owner's mark/logo | Owner's brand |
| 3D burgers and ingredients | Procedural geometry and canvas textures written for this project (`src/components/three/`) | Original work in this repo |
| Hero, product, promo, signature and story photos | [Unsplash](https://unsplash.com), hotlinked from `images.unsplash.com` (list below, defined in `src/data/photos.ts`) | [Unsplash License](https://unsplash.com/license): free for commercial use, no attribution required (credited anyway) |
| Ingredient, layer and custom-burger images in `public/images/` | Offline renders of the procedural 3D code (`npm run render:products`) | Original work in this repo |
| Delivery scene (skyline, road, scooter) | Inline SVG drawn for this project (`src/sections/Delivery.tsx`) | Original work in this repo |
| Lighting | drei `Environment` with code-defined `Lightformer`s; no HDRI file is downloaded | — |
| Fonts | Bricolage Grotesque, Unbounded, Manrope, Noto Sans Bengali (৳ glyph only), via Google Fonts | SIL Open Font License 1.1 |
| Icons | lucide-react | ISC |
| Libraries | React, three.js, @react-three/fiber, drei, GSAP, zustand, zod, react-hook-form, Tailwind CSS | MIT / ISC; GSAP under its standard "no charge" licence (free for commercial use since 3.13) |

## Unsplash photo credits

These are illustrative stock photos, **not photos of Burgello's own food**. The footer
says so. Replace them with the restaurant's own photography before launch if possible.
Before relying on any single photo, open its page and confirm it is still free (not
Unsplash+).

| Used for | Photographer (photo page) | CDN id |
| --- | --- | --- |
| hero | [amirali mirhashemian](https://unsplash.com/photos/burger-with-lettuce-and-tomatoes-sc5sTPMrVfk) | `photo-1568901346375-23c9450c58cd` |
| classic | [David Foodphototasty](https://unsplash.com/photos/burger-with-lettuce-and-tomato-E94j3rMcxlw) | `photo-1586190848861-99aa4a171e90` |
| flamezilla | [Ilya Mashkov](https://unsplash.com/photos/cheeseburger-with-fresh-vegetables-_qxbJUr9RqI) | `photo-1571091718767-18b5b1457add` |
| smokyBbq | [Israel Albornoz](https://unsplash.com/photos/burger-on-brown-wooden-table-YFG2_ZYoMWQ) | `photo-1625683257212-116d74981941` |
| truffle | [Harry Dona](https://unsplash.com/photos/burger-with-lettuce-and-tomato-on-black-ceramic-plate-gJNul52OjSM) | `photo-1601338454663-49f9b4589681` |
| royal | [Eiliv Aceron](https://unsplash.com/photos/double-cheeseburger-with-pickles-pu6b4yIlQF4) | `photo-1607013251379-e6eecfffe234` |
| smashSingle | [Arvid Skywalker](https://unsplash.com/photos/a-cheeseburger-on-a-black-plate-on-a-grill-SuStMDMym6M) | `photo-1678110707289-ab14382a1625` |
| smashDouble | [amirali mirhashemian](https://unsplash.com/photos/double-patty-cheeseburger-jh5XyK4Rr3Y) | `photo-1572802419224-296b0aeee0d9` |
| crispyChicken | [David Foodphototasty](https://unsplash.com/photos/a-chicken-sandwich-with-lettuce-and-mayonnaise-on-a-black-background-VFVnZfogE7s) | `photo-1692737349870-e3bfc704ebf9` |
| spicyChicken | [David Foodphototasty](https://unsplash.com/photos/a-chicken-sandwich-with-lettuce-and-mayonnaise-on-a-black-background-sxapiJ8zbq0) | `photo-1692737348416-0a4fa4cf1523` |
| gardenVeg | [Lefteris kallergis](https://unsplash.com/photos/selective-focus-photography-of-hamburger-with-sliced-tomatoes-and-vegetables-_TLKIVSW6Do) | `photo-1520072959219-c595dc870360` |
| comboClassic | [Mike](https://unsplash.com/photos/burger-with-lettuce-and-fries-PxJ9zkM2wdA) | `photo-1594212699903-ec8a3eca50f5` |
| comboFlamezilla | [Jonathan Borba](https://unsplash.com/photos/burger-with-fries-8l8Yl2ruUsg) | `photo-1561758033-d89a9ad46330` |
| fries | [Louis Hansel](https://unsplash.com/photos/fries-on-black-paper-cone-IRHPJVoP7qw) | `photo-1556710986-4a70434a76c0` |
| loadedFries | [Christine von Raesfeld](https://unsplash.com/photos/potato-fries-on-black-ceramic-plate-Yk-PH1wFHQU) | `photo-1609530127564-bee93ebe1c9e` |
| onionRings | [Farhad Ibrahimzade](https://unsplash.com/photos/fried-food-on-black-textile-HU_ubYnwElc) | `photo-1625938146369-adc83368bda7` |
| softDrink | [Giorgio Trovato](https://unsplash.com/photos/red-cup-on-wooden-table-XlfKOxCJuD4) | `photo-1570900652780-31674a93b68d` |
| lemonade | [montatip lilitsanong](https://unsplash.com/photos/clear-drinking-glass-with-ice-and-lemon-mZT5bMpmDGQ) | `photo-1621330716555-5cad596c4562` |

## The reference video

The supplied screen recording (`Feed _ LinkedIn.mp4`) was used only to study layout,
section order and motion. Extracted frames are kept out of the repository
(`references/` is git-ignored) because they show another brand's name and assets.
No code, images, copy or brand elements from it are reused. See
[REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md).

## Honesty notes

- The 3D food (builder, ingredient breakdown) is stylised and procedural. It is not a
  photoreal scan and should not be described as one.
- Product photos are stock photos that illustrate each menu concept; they are not the
  actual dishes.
- No model download links exist; `modelPath` is `null` for every product and ingredient.
- If real photography or licensed GLB models are added later, record their source and
  licence in this table.

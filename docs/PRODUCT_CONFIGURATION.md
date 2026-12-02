# Product and business configuration

Everything a shop owner needs to change lives in `src/config/` and `src/data/`. No code
changes are needed for prices, products or contact details. After editing, run
`npm run build` (or let Vercel rebuild on push).

> **Current state:** all prices, delivery zones and fees are **demonstration values**.
> Contact details, hours, social links and the WhatsApp number are **empty** and show
> "To be announced" on the site. Allergen lists are empty until verified by the kitchen.
> Ratings are hidden because there are no verified reviews.

## Money

All amounts are integers in **paisa** (৳1 = 100). `price: 45000` shows as ৳450.

## Contact, WhatsApp, hours, social (`src/config/store.ts`)

| Field | Format | When empty |
| --- | --- | --- |
| `whatsappNumber` | Digits only, with country code: `8801XXXXXXXXX` | Checkout offers only "Copy message" and a warning |
| `phone`, `email`, `address` | Free text | Footer shows "To be announced" |
| `openingHours` | `[{ days: 'Sat–Thu', hours: '12:00–23:00' }]` | Footer shows "To be announced" |
| `social[].url` | Full URL | Icon shown, marked "Link coming soon" |
| `analytics.*` | GA4 `G-…`, GTM `GTM-…`, Meta Pixel ID | No tracking, no consent banner |
| `pricesAreDemo` | `true` / `false` | Set to `false` once prices are approved to remove the demo-price notice in the bag |

## Delivery zones (`src/config/shipping.ts`)

```ts
{ id: 'gulshan', name: 'Gulshan', fee: 6000 },   // ৳60
{ id: 'other', name: 'Other area — fee to be confirmed', fee: null },
```

`fee: null` shows "To be confirmed" and the message says "Delivery Charge: To Be Confirmed".

## Products (`src/data/products.ts`)

Each product: `id`, `slug`, `name`, `category` (`beef | chicken | smash | premium | combo | side | drink`),
`tagline`, `description`, `price`, optional `salePrice` (only for a real, approved
offer), `image`, `imageAlt`, `ingredientLabels`, `available`, `featured`, `signature`,
optional `badge` (descriptive only, e.g. "Spicy"; never "Best seller" without data).

- `signature: true` puts a product in "The Signature Five" carousel (keep it to five).
- `available: false` keeps the card but disables ordering.
- Each product's photo is chosen in `productPhotos` in `src/data/products.ts`, using the
  Unsplash photos listed in `src/data/photos.ts`. To add one, put its CDN id,
  photographer and page slug in `photos.ts` and credit it in `docs/ASSET_LICENSES.md`.
- The restaurant's own photography can replace any of them: drop a WebP in
  `public/images/burgers/` and pass `image: '/images/burgers/<file>.webp'` in the product.
- `recipes.ts` (same `id`) defines the burger's layers when a customer taps
  "Customise" and it opens in the 3D builder.

## Builder ingredients (`src/data/ingredients.ts`, `src/data/categories.ts`)

See [BURGER_BUILDER_GUIDE.md](BURGER_BUILDER_GUIDE.md). Prices, `maxQuantity`,
`available` and category limits (`maxTotal`) are all editable there.

## Brand and SEO

- `src/config/brand.ts`: name, tagline, short copy.
- `index.html`: title, description, canonical URL (currently `https://burgello.com/`,
  update if the domain differs), Open Graph image, and the Restaurant JSON-LD. Add the
  real address, phone and opening hours to the JSON-LD only once they are confirmed.
- `public/sitemap.xml` and `public/robots.txt` reference the same domain.

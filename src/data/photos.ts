/**
 * Real food photography, served from Unsplash's image CDN (hotlinked, as
 * Unsplash recommends). All photos are free under the Unsplash License
 * (https://unsplash.com/license): commercial use allowed, no attribution
 * required. We credit photographers anyway in docs/ASSET_LICENSES.md and the
 * footer. These are illustrative stock photos, not photos of Burgello's food.
 */
export interface Photo {
  /** Unsplash CDN id: the part after `images.unsplash.com/`. */
  id: string;
  photographer: string;
  page: string;
}

const photo = (id: string, photographer: string, slug: string): Photo => ({
  id,
  photographer,
  page: `https://unsplash.com/photos/${slug}`,
});

export const photos = {
  hero: photo(
    'photo-1568901346375-23c9450c58cd',
    'amirali mirhashemian',
    'burger-with-lettuce-and-tomatoes-sc5sTPMrVfk',
  ),
  classic: photo(
    'photo-1586190848861-99aa4a171e90',
    'David Foodphototasty',
    'burger-with-lettuce-and-tomato-E94j3rMcxlw',
  ),
  flamezilla: photo(
    'photo-1571091718767-18b5b1457add',
    'Ilya Mashkov',
    'cheeseburger-with-fresh-vegetables-_qxbJUr9RqI',
  ),
  smokyBbq: photo(
    'photo-1625683257212-116d74981941',
    'Israel Albornoz',
    'burger-on-brown-wooden-table-YFG2_ZYoMWQ',
  ),
  truffle: photo(
    'photo-1601338454663-49f9b4589681',
    'Harry Dona',
    'burger-with-lettuce-and-tomato-on-black-ceramic-plate-gJNul52OjSM',
  ),
  royal: photo(
    'photo-1607013251379-e6eecfffe234',
    'Eiliv Aceron',
    'double-cheeseburger-with-pickles-pu6b4yIlQF4',
  ),
  smashSingle: photo(
    'photo-1678110707289-ab14382a1625',
    'Arvid Skywalker',
    'a-cheeseburger-on-a-black-plate-on-a-grill-SuStMDMym6M',
  ),
  smashDouble: photo(
    'photo-1572802419224-296b0aeee0d9',
    'amirali mirhashemian',
    'double-patty-cheeseburger-jh5XyK4Rr3Y',
  ),
  crispyChicken: photo(
    'photo-1692737349870-e3bfc704ebf9',
    'David Foodphototasty',
    'a-chicken-sandwich-with-lettuce-and-mayonnaise-on-a-black-background-VFVnZfogE7s',
  ),
  spicyChicken: photo(
    'photo-1692737348416-0a4fa4cf1523',
    'David Foodphototasty',
    'a-chicken-sandwich-with-lettuce-and-mayonnaise-on-a-black-background-sxapiJ8zbq0',
  ),
  gardenVeg: photo(
    'photo-1520072959219-c595dc870360',
    'Lefteris kallergis',
    'selective-focus-photography-of-hamburger-with-sliced-tomatoes-and-vegetables-_TLKIVSW6Do',
  ),
  comboClassic: photo(
    'photo-1594212699903-ec8a3eca50f5',
    'Mike',
    'burger-with-lettuce-and-fries-PxJ9zkM2wdA',
  ),
  comboFlamezilla: photo(
    'photo-1561758033-d89a9ad46330',
    'Jonathan Borba',
    'burger-with-fries-8l8Yl2ruUsg',
  ),
  fries: photo(
    'photo-1556710986-4a70434a76c0',
    'Louis Hansel',
    'fries-on-black-paper-cone-IRHPJVoP7qw',
  ),
  loadedFries: photo(
    'photo-1609530127564-bee93ebe1c9e',
    'Christine von Raesfeld',
    'potato-fries-on-black-ceramic-plate-Yk-PH1wFHQU',
  ),
  onionRings: photo(
    'photo-1625938146369-adc83368bda7',
    'Farhad Ibrahimzade',
    'fried-food-on-black-textile-HU_ubYnwElc',
  ),
  softDrink: photo(
    'photo-1570900652780-31674a93b68d',
    'Giorgio Trovato',
    'red-cup-on-wooden-table-XlfKOxCJuD4',
  ),
  lemonade: photo(
    'photo-1621330716555-5cad596c4562',
    'montatip lilitsanong',
    'clear-drinking-glass-with-ice-and-lemon-mZT5bMpmDGQ',
  ),
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

const CDN = 'https://images.unsplash.com/';

/** Cropped, auto-format URL for a photo at a given width (and optional height). */
export const photoUrl = (p: Photo, width: number, height?: number): string => {
  const params = new URLSearchParams({ auto: 'format', fit: 'crop', w: String(width), q: '75' });
  if (height) params.set('h', String(height));
  return `${CDN}${p.id}?${params.toString()}`;
};

/** Square (or given aspect) srcset for responsive <img>. */
export const photoSrcSet = (p: Photo, aspect = 1, widths = [400, 700, 1000, 1400]): string =>
  widths.map((w) => `${photoUrl(p, w, Math.round(w / aspect))} ${w}w`).join(', ');

export const isRemotePhoto = (src: string | undefined): boolean => Boolean(src?.startsWith(CDN));

/** Rebuild a srcset from any `photoUrl` string, keeping its aspect ratio. */
export const srcSetFromUrl = (src: string, widths = [400, 700, 1000, 1400]): string | undefined => {
  if (!isRemotePhoto(src)) return undefined;
  const url = new URL(src);
  const w = Number(url.searchParams.get('w'));
  const h = Number(url.searchParams.get('h'));
  const aspect = w && h ? w / h : 0;
  return widths
    .map((width) => {
      const u = new URL(src);
      u.searchParams.set('w', String(width));
      if (aspect) u.searchParams.set('h', String(Math.round(width / aspect)));
      return `${u.toString()} ${width}w`;
    })
    .join(', ');
};

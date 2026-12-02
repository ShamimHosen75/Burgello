/**
 * Renders product and ingredient images from the procedural 3D scene.
 * Usage: start `npm run dev` (port 5173), then `npm run render:products [filter]`.
 * Output: PNG frames in public/images/_raw, converted to WebP by scripts/to-webp.py.
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const base = process.env.RENDER_URL ?? 'http://127.0.0.1:5173/render.html';
const filter = process.argv[2] ?? '';

const ingredients = [
  'bun-sesame', 'bun-brioche', 'bun-potato', 'bun-wheat',
  'patty-beef', 'patty-chicken', 'patty-spicy', 'patty-double-beef', 'patty-veg',
  'cheese-cheddar', 'cheese-american', 'cheese-mozzarella', 'cheese-pepperjack',
  'veg-lettuce', 'veg-tomato', 'veg-onion', 'veg-pickles', 'veg-jalapeno', 'veg-mushroom',
  'sauce-signature', 'sauce-bbq', 'sauce-garlic-mayo', 'sauce-spicy', 'sauce-mustard', 'sauce-ketchup',
  'addon-extra-patty', 'addon-extra-cheese', 'addon-egg', 'addon-caramelized-onion', 'addon-onion-rings', 'addon-crispy-mushroom',
];

const jobs = [
  // Product photos are real Unsplash photos (src/data/photos.ts); only the custom
  // burger thumbnail and builder/breakdown assets are rendered from the 3D code.
  { out: 'burgers/custom', q: 'kind=burger&id=showcase', size: [900, 900] },
  { out: 'hero/breakdown-fallback', q: 'kind=burger&id=showcase&angle=0.12&explode=1&dist=12', size: [900, 1400] },
  ...ingredients.map((id) => ({ out: `ingredients/${id}`, q: `kind=ingredient&id=${id}&angle=0.62`, size: [400, 400] })),
  ...ingredients.map((id) => ({ out: `layers/${id}`, q: `kind=ingredient&id=${id}&angle=0.16`, size: [600, 300] })),
].filter((j) => j.out.includes(filter));

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const job of jobs) {
  const page = await browser.newPage({ viewport: { width: job.size[0] / 2, height: job.size[1] / 2 }, deviceScaleFactor: 2 });
  await page.goto(`${base}?${job.q}`);
  await page.waitForSelector('body[data-ready="1"]', { timeout: 60000 });
  await page.waitForTimeout(400);
  const file = `public/images/_raw/${job.out}.png`;
  mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  await page.locator('canvas').screenshot({ path: file, omitBackground: true });
  await page.close();
  console.log('rendered', job.out);
}
await browser.close();
execFileSync('python3', ['-I', 'scripts/to-webp.py'], { stdio: 'inherit' });

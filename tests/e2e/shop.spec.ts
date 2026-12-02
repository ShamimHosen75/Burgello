import { expect, test } from '@playwright/test';
import { openSite, scrollToSection } from './helpers';

test.describe('storefront', () => {
  test('hero, navigation and SEO basics render', async ({ page }) => {
    await openSite(page);
    await expect(page).toHaveTitle(/Burgello/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Bold flavour/i);
    await expect(page.getByRole('link', { name: /Explore our burgers/i }).first()).toBeVisible();
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('footer')).toContainText(String(new Date().getFullYear()));
  });

  test('signature carousel advances', async ({ page }) => {
    await openSite(page);
    await scrollToSection(page, 'signature');
    const name = page.getByTestId('signature-name');
    const first = await name.textContent();
    await page.getByTestId('signature-next').click();
    await expect(name).not.toHaveText(first ?? '');
  });

  test('adding from the menu updates the bag and drawer', async ({ page }) => {
    await openSite(page);
    await scrollToSection(page, 'menu');
    await page
      .locator('#menu')
      .getByRole('button', { name: /^Add .* to order$/ })
      .first()
      .click();
    await expect(page.getByTestId('bag-count')).toHaveText('1');
    await page.getByTestId('bag-button').click();
    await expect(page.getByTestId('cart-item')).toHaveCount(1);
    await expect(page.getByTestId('cart-subtotal')).toContainText('৳');
  });

  test('menu shows 8 items until "See all items" is pressed', async ({ page }) => {
    await openSite(page);
    await scrollToSection(page, 'menu');
    const cards = page.locator('#menu [data-testid="product-card"]');
    await expect(cards).toHaveCount(8);
    const toggle = page.getByTestId('menu-see-all');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(cards).toHaveCount(17);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await toggle.click();
    await expect(cards).toHaveCount(8);
  });

  test('bag survives a reload', async ({ page }) => {
    await openSite(page);
    await scrollToSection(page, 'menu');
    await page
      .locator('#menu')
      .getByRole('button', { name: /^Add .* to order$/ })
      .first()
      .click();
    await expect(page.getByTestId('bag-count')).toHaveText('1');
    await page.reload();
    await expect(page.getByTestId('bag-count')).toHaveText('1');
  });
});

test.describe('burger builder', () => {
  test('adding ingredients updates price and adds a custom burger', async ({ page }) => {
    await openSite(page);
    await scrollToSection(page, 'build');
    const price = page.getByTestId('builder-price-badge');
    const before = await price.textContent();
    await page.locator('#build').getByRole('tab', { name: /patt/i }).click();
    await page
      .locator('#ingredient-panel')
      .getByRole('button', { name: /^Add .*Beef/i })
      .first()
      .click();
    await expect(price).not.toHaveText(before ?? '');
    const add = page.getByTestId('builder-add');
    await expect(add).toBeEnabled();
    await add.click();
    await expect(page.getByTestId('bag-count')).toHaveText('1');
  });
});

test.describe('checkout', () => {
  test('validates, prepares a WhatsApp message and never claims a confirmed order', async ({
    page,
  }) => {
    await openSite(page);
    await scrollToSection(page, 'menu');
    await page
      .locator('#menu')
      .getByRole('button', { name: /^Add .* to order$/ })
      .first()
      .click();
    await page.getByTestId('bag-button').click();
    await page.getByTestId('cart-checkout').click();

    await page.getByTestId('checkout-prepare').click();
    await expect(page.locator('#co-name')).toHaveAttribute('aria-invalid', 'true');

    await page.locator('#co-name').fill('Test Customer');
    await page.locator('#co-phone').fill('01712345678');
    await page.locator('#co-address').fill('House 1, Road 2');
    await page.locator('#co-zone').selectOption({ index: 1 });
    await page.locator('#co-notes').fill('Extra napkins');
    await page.getByTestId('checkout-prepare').click();

    const message = page.getByTestId('checkout-message');
    await expect(message).toHaveValue(/Test Customer/);
    await expect(message).toHaveValue(/01712345678/);
    await expect(message).toHaveValue(/House 1, Road 2/);
    await expect(message).toHaveValue(/Extra napkins/);
    await expect(message).toHaveValue(/Cash on Delivery/i);
    await expect(page.getByTestId('checkout-status')).toContainText('Your order details are ready');
    await expect(page.getByText(/order (is )?confirmed/i)).toHaveCount(0);
    // No business number is configured in this repo, so only the copy route is offered.
    await expect(page.getByTestId('checkout-whatsapp')).toHaveCount(0);
    await expect(page.getByTestId('checkout-copy')).toBeVisible();
  });
});

test.describe('resilience', () => {
  test('no horizontal scroll', async ({ page }) => {
    await openSite(page);
    for (const id of ['signature', 'menu', 'breakdown', 'story', 'build', 'delivery']) {
      const el = page.locator(`#${id}`);
      if ((await el.count()) === 0) continue;
      await el.scrollIntoViewIfNeeded();
    }
    const overflow = await page.evaluate(() => {
      window.scrollTo({ left: 200 });
      return window.scrollX;
    });
    expect(overflow).toBe(0);
  });

  test('WebGL fallback still lets people build a burger', async ({ page }) => {
    await openSite(page, '?nowebgl');
    await expect(page.locator('canvas')).toHaveCount(0);
    await scrollToSection(page, 'build');
    await page.locator('#build').getByRole('tab', { name: /patt/i }).click();
    await page
      .locator('#ingredient-panel')
      .getByRole('button', { name: /^Add .*Beef/i })
      .first()
      .click();
    await expect(page.getByTestId('builder-add')).toBeEnabled();
  });

  test('reduced motion skips the preloader animation and still renders', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await openSite(page);
    await expect(page.locator('#build')).toBeAttached();
    await context.close();
  });
});

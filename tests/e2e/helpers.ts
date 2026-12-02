import { expect, type Page } from '@playwright/test';

/** Open the site with the preloader finished and the consent banner dismissed. */
export const openSite = async (page: Page, query = '') => {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem('burgello:analytics-consent', 'denied');
    } catch {
      /* storage blocked */
    }
  });
  await page.goto(`/${query}`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('[data-testid="preloader"]')).toHaveCount(0, { timeout: 15_000 });
};

export const scrollToSection = async (page: Page, id: string) => {
  await page.locator(`#${id}`).scrollIntoViewIfNeeded();
};

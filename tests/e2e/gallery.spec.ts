import { expect, test } from '@playwright/test';

const targets = [
  { name: 'Vue 3', url: '/gallery/' },
  { name: 'uni-app H5', url: 'http://127.0.0.1:4372/#/pages/components/index' },
];

for (const target of targets) {
  test(`${target.name} gallery uses its shared wallpaper stages and fits on mobile`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const art = new Set<string>();
    page.on('response', response => {
      const path = new URL(response.url()).pathname;
      if (response.ok() && /\/(?:rose|violet|mint|amber)(?:-\w+)?\.jpg$/.test(path)) art.add(path);
    });
    await page.goto(target.url);
    await expect(page.locator('.component-demo__section')).toHaveCount(6);
    await expect.poll(() => art.size).toBe(4);
    await expect(page.locator('#button-state')).toHaveText('Presses 0');
    await page.locator('#primary-button').click();
    await expect(page.locator('#button-state')).toHaveText('Presses 1');
    await page.locator('#theme-trigger').click();
    await expect(page.locator('.component-demo')).toHaveClass(/component-demo--dark/);
    await expect.poll(async () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

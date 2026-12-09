import { expect, test } from '@playwright/test';

const uniGallery = new URL(process.env.GLASS_UNI_TEST_URL ?? 'http://127.0.0.1:4372/');
uniGallery.hash = '/pages/components/index';
const targets = [
  { name: 'Vue 3', url: '/gallery/' },
  { name: 'uni-app H5', url: uniGallery.href },
];

for (const target of targets) {
  test(`${target.name} gallery uses its shared wallpaper stages and fits on mobile`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    const art = new Set<string>();
    page.on('response', response => {
      const path = new URL(response.url()).pathname;
      if (response.ok() && /\/(?:rose|violet|mint|amber)(?:-\w+)?\.jpg$/.test(path)) art.add(path);
    });
    await page.goto(target.url);
    await expect(page.locator('.component-demo__section')).toHaveCount(6);
    await expect.poll(() => art.size).toBe(4);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.locator('img.component-demo__wallpaper').evaluateAll(images =>
      Promise.all(images.map(image => (image as HTMLImageElement).decode())),
    );
    await expect(page.locator('#button-state')).toHaveText('Presses 0');
    const primary = page.getByRole('button', { name: 'Press', exact: true });
    await expect(primary).toBeInViewport();
    await primary.click();
    await expect(page.locator('#button-state')).toHaveText('Presses 1');
    await page.locator('#theme-trigger').click();
    await expect(page.locator('.component-demo')).toHaveClass(/component-demo--dark/);
    await expect.poll(async () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

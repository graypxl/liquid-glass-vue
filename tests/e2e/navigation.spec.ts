import { expect, test } from '@playwright/test';

test('tab bar follows pointer and commits exactly on release', async ({ page }) => {
  await page.goto('/docs/#tab-bar');
  const preview = page.locator('#tab-bar [data-example="Icons and Labels"]');
  const bar = preview.getByRole('tablist');
  const first = bar.getByRole('tab', { name: 'Home' });
  const target = bar.getByRole('tab', { name: 'Favorites' });
  const lens = bar.locator(':scope > .lg-track__lens');
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(bar).toHaveCSS('height', '68px');
  const from = (await first.boundingBox())!;
  const to = (await target.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
  await expect(lens).toHaveCSS('opacity', '1');
  await expect(lens.locator('.lg-mirror__viewport')).toHaveAttribute('style', /filter:/);
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await page.mouse.up();
  await expect(target).toHaveAttribute('aria-selected', 'true');
  await expect(lens).toHaveCSS('opacity', '0');
  await target.focus();
  await page.keyboard.press('End');
  await expect(bar.getByRole('tab', { name: 'Search' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(first).toBeFocused();
});

test('icon-only navigation keeps the accessible names', async ({ page }) => {
  await page.goto('/docs/#tab-bar');
  const preview = page.locator('#tab-bar [data-example="Icons Only"]');
  const bar = preview.getByRole('tablist');
  await expect(bar.getByRole('tab', { name: 'Home' })).toBeVisible();
  await expect(bar.locator(':scope > .lg-track__item .lg-nav__label')).toHaveCount(0);
  await bar.getByRole('tab', { name: 'Search' }).click();
  await expect(bar.getByRole('tab', { name: 'Search' })).toHaveAttribute('aria-selected', 'true');
});

test('segmented modes share selection mechanics and keep their distinct sizes', async ({ page }) => {
  await page.goto('/docs/#segmented');
  const standard = page.getByRole('tablist', { name: 'Mode' });
  const compact = page.getByRole('tablist', { name: 'Range' });
  await expect(standard.getByRole('tab', { name: 'Chat' })).toHaveCSS('height', '36px');
  await expect(compact.getByRole('tab', { name: 'Day' })).toHaveCSS('height', '28px');
  await standard.getByRole('tab', { name: 'Chat' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(standard.getByRole('tab', { name: 'Work' })).toHaveAttribute('aria-selected', 'true');
  await compact.getByRole('tab', { name: 'Month' }).click();
  await expect(compact.getByRole('tab', { name: 'Month' })).toHaveAttribute('aria-selected', 'true');
});

test('a rejected controlled change snaps back and mirrored SVG classes stay in sync', async ({ page }) => {
  await page.goto('/testing/');
  const bar = page.getByRole('tablist', { name: 'Controlled navigation' });
  const first = bar.getByRole('tab', { name: 'Home' });
  const saved = bar.getByRole('tab', { name: 'Saved' });
  const from = (await first.boundingBox())!;
  const to = (await saved.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await first.locator('svg').evaluate(icon => icon.classList.add('new-artwork'));
  await expect(bar.locator('.lg-track__lens [data-lg-copy] svg.new-artwork')).toHaveCount(1);
  await page.mouse.up();
  await expect(page.locator('#requested')).toHaveText('1');
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(bar.locator(':scope > .lg-track__select')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});

test('unused filters are bounded and active lenses retain their definition', async ({ page }) => {
  await page.goto('/testing/');
  const result = await page.evaluate(() => window.fillFilterCache());
  expect(result.before).toBeGreaterThanOrEqual(60);
  expect(result.after).toBeLessThanOrEqual(result.original + 48);
  expect(result.activeRetained).toBe(true);
});

test('a denied canvas context does not break controls or later filter baking', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    let failed = false;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof getContext>) {
      if (!failed && args[0] === '2d') {
        failed = true;
        throw new Error('Canvas blocked by the test');
      }
      return Reflect.apply(getContext, this, args);
    } as typeof getContext;
  });
  await page.goto('/testing/');
  const bar = page.getByRole('tablist', { name: 'Controlled navigation' });
  await expect(bar).toHaveAttribute('data-ready', '');
  await expect.poll(() => page.locator('svg[data-liquid-glass-defs] filter').count()).toBeGreaterThan(0);
  await bar.getByRole('tab', { name: 'Saved' }).click();
  await expect(page.locator('#requested')).toHaveText('1');
  expect(errors).toEqual([]);
});

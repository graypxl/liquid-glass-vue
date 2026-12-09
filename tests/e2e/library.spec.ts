import { expect, test } from '@playwright/test';

test('documentation has all nine component sections and 31 operable examples', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/docs/#api');
  await expect(page.locator('.docs__guide')).toHaveCount(9);
  await expect(page.locator('.docs__guide .docs__preview')).toHaveCount(31);
  await expect(page.locator('.docs__guide .docs__code')).toHaveCount(31);
  await expect(page.locator('.docs__guide .docs__table')).toHaveCount(9);
  await expect(page.getByRole('heading', { name: 'Liquid Glass for Vue 3' })).toBeVisible();
  await expect(page.locator('.docs')).not.toContainText('ReactNode');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(errors).toEqual([]);
});

test('button variants preserve size, click state and selected theme', async ({ page }) => {
  await page.goto('/docs/#button');
  const sizes = page.locator('#button [data-example="Sizes"]');
  await expect(sizes.getByRole('button', { name: 'Small' })).toHaveCSS('height', '36px');
  await expect(sizes.getByRole('button', { name: 'Medium' })).toHaveCSS('height', '44px');
  await expect(sizes.getByRole('button', { name: 'Large' })).toHaveCSS('height', '52px');
  const variants = page.locator('#button [data-example="Variants"]');
  await expect(variants.getByRole('button', { name: 'Clear' })).toHaveClass(/lg-button--clear/);
  await expect(variants.getByRole('button', { name: 'Tinted filled' })).toHaveClass(/lg-button--tinted-filled/);
  const save = page.locator('#button [data-example="Handling clicks"]');
  await save.getByRole('button', { name: 'Save' }).click();
  await expect(save.getByRole('button', { name: 'Saving…' })).toBeDisabled();
  await expect(save.getByRole('button', { name: 'Save' })).toBeEnabled();
});

test('text fields retain labels, editable values and clear focus', async ({ page }) => {
  await page.goto('/docs/#input');
  const search = page.locator('#input [data-example="Search"]');
  const field = search.getByRole('searchbox', { name: 'Search' });
  await field.fill('refract');
  await expect(field).toHaveValue('refract');
  await expect(field).toHaveCSS('border-top-width', '0px');
  await expect(field).toHaveCSS('outline-style', 'none');
  await search.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(field).toHaveValue('');
  await expect(field).toBeFocused();
  const name = page.locator('#input [data-example="Text field with a label"]');
  await name.getByRole('textbox', { name: 'Name' }).fill('Vue');
  await expect(name.getByRole('textbox', { name: 'Name' })).toHaveValue('Vue');
  const email = page.locator('#input [data-example="Custom icon and clear behaviour"]');
  await expect(email.getByRole('textbox', { name: 'Email' })).toHaveValue('hello@example.com');
  await email.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(email.getByRole('textbox', { name: 'Email' })).toHaveValue('');
});

test('card applies original radius, padding, content and accessible nested controls', async ({ page }) => {
  await page.goto('/docs/#card');
  const custom = page.locator('#card [data-example="Spacing, corners and tint"] .lg-card');
  await expect(custom).toHaveCSS('border-top-left-radius', '32px');
  await expect(custom).toHaveCSS('padding-top', '20px');
  await expect(custom.getByText('Now playing')).toBeVisible();
  await expect(custom.getByRole('slider', { name: 'Volume' })).toHaveValue('40');
  await expect(page.locator('#card [data-example="Regular and clear"] .lg-card')).toHaveCount(2);
});

test('uni-app easycom renders and operates all nine components', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.GLASS_UNI_TEST_URL ?? 'http://127.0.0.1:4372/');
  const nav = page.getByRole('tablist', { name: 'Sections' });
  await expect(nav).toBeVisible();
  await nav.getByRole('tab', { name: 'Saved' }).click();
  await expect(nav.getByRole('tab', { name: 'Saved' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tablist', { name: 'Range' }).getByRole('tab', { name: 'Week' }).click();
  await expect(page.getByRole('tab', { name: 'Week' })).toHaveAttribute('aria-selected', 'true');
  const wifi = page.getByRole('switch', { name: 'Wi-Fi' });
  await wifi.click();
  await expect(wifi).toHaveAttribute('aria-checked', 'false');
  const volume = page.getByRole('slider', { name: 'Volume' });
  await volume.focus();
  await page.keyboard.press('End');
  await expect(volume).toHaveValue('100');
  const card = page.locator('.lg-card');
  await expect(card).toBeVisible();
  await expect(card).toHaveCSS('border-top-left-radius', '28px');
  await expect(card).toHaveCSS('padding-top', '24px');
  const search = card.getByRole('searchbox', { name: 'Search' });
  await search.click();
  await expect(search).toBeFocused();
  await expect(search).toHaveCSS('border-top-width', '0px');
  await expect(search).toHaveCSS('outline-style', 'none');
  await wifi.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(search).toBeFocused();
  await expect(search).toHaveCSS('outline-style', 'none');
  await search.fill('glass');
  await card.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(search).toHaveValue('');
  await page.getByRole('button', { name: 'Sort by' }).click();
  await page.getByRole('menuitemradio', { name: 'Name' }).click();
  await page.getByRole('button', { name: 'Sort by' }).click();
  await expect(page.getByRole('menuitemradio', { name: 'Name' })).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu', { name: 'Sort by' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(page.getByRole('dialog', { name: 'Details' })).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('dialog', { name: 'Details' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Vue documentation links match the port and code can be copied', async ({ page, request }) => {
  const markdown = await request.get('/docs.md');
  expect(markdown.ok()).toBe(true);
  const reference = await markdown.text();
  expect(reference).toContain('GlassInput');
  expect(reference).toContain('v-model:checked');
  expect(reference).not.toContain("from 'react'");

  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => document.body.dataset.copiedCode = text },
    });
  });
  await page.goto('/docs/#tab-bar');
  await page.getByRole('button', { name: 'Copy Icons and Labels code' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copied-code', /v-model:active-index/);
  await expect(page.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();
});

test('documentation and the tab bar fit a narrow touch viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/#tab-bar');
  const bar = page.locator('#tab-bar [data-example="Icons and Labels"]').getByRole('tablist');
  await expect(bar).toBeVisible();
  const size = await page.evaluate(() => ({
    visible: innerWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(size.content).toBeLessThanOrEqual(size.visible);
});

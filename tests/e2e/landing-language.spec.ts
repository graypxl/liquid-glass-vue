import { expect, test } from '@playwright/test';

test('switching the homepage language keeps the section anchor and URL query', async ({ page }) => {
  await page.goto('/?from=readme#install');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  const toChinese = page.getByRole('link', { name: 'Switch to Simplified Chinese' });
  await expect(toChinese).toHaveAttribute('hreflang', 'zh-CN');
  await toChinese.click();
  await expect(page).toHaveURL(/\/zh\/\?from=readme#install$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('#install').getByRole('heading', { name: '快速开始', exact: true })).toBeVisible();

  const toEnglish = page.getByRole('link', { name: '切换至英语' });
  await expect(toEnglish).toHaveAttribute('hreflang', 'en');
  await toEnglish.click();
  await expect(page).toHaveURL(/\/\?from=readme#install$/);
  await expect(page.locator('#install').getByRole('heading', { name: 'Get Started', exact: true })).toBeVisible();
});

test('the Chinese homepage is directly reachable and its language control fits a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/zh/#components');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  const control = page.getByRole('link', { name: '切换至英语' });
  await expect(control).toBeVisible();
  await expect(control).toHaveAttribute('href', '/#components');
  const bounds = await control.boundingBox();
  expect(bounds?.x).toBeGreaterThanOrEqual(0);
  expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(320);
  await page.reload();
  await expect(control).toHaveAttribute('href', '/#components');
});

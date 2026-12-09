import { expect, test, type Locator, type Page } from '@playwright/test';

function example(page: Page, section: 'switch' | 'slider', title: string) {
  return page.locator(`#${section} [data-example="${title}"]`);
}

async function point(locator: Locator, fraction = 0.5) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error('Expected a visible control');
  return { x: box.x + box.width * fraction, y: box.y + box.height / 2, width: box.width };
}

test('Switch preserves controlled, initial, disabled and accessible states', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/docs/#switch');
  const controlled = example(page, 'switch', 'Controlled').getByRole('switch', { name: 'Example switch' });
  const uncontrolled = example(page, 'switch', 'Uncontrolled').getByRole('switch', { name: 'Bluetooth' });
  const disabled = example(page, 'switch', 'Disabled').getByRole('switch', { name: 'Managed by your organisation' });

  await expect(controlled).toHaveAttribute('aria-checked', 'true');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await controlled.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(controlled).toBeInViewport();
  await controlled.click();
  await expect(controlled).toHaveAttribute('aria-checked', 'false');
  await controlled.press('Space');
  await expect(controlled).toHaveAttribute('aria-checked', 'true');
  await expect(controlled).toHaveAttribute('data-keyboard', '');

  await expect(uncontrolled).toHaveAttribute('aria-checked', 'true');
  await uncontrolled.press('Enter');
  await expect(uncontrolled).toHaveAttribute('aria-checked', 'false');
  await expect(controlled).toHaveAttribute('aria-checked', 'true');

  await expect(disabled).toBeDisabled();
  await disabled.evaluate((element: HTMLButtonElement) => element.click());
  await expect(disabled).toHaveAttribute('aria-checked', 'true');
});

test('Switch lifts while held and commits at release', async ({ page }) => {
  await page.goto('/docs/#switch');
  const control = example(page, 'switch', 'Controlled').getByRole('switch', { name: 'Example switch' });
  const start = await point(control, 0.72);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  try {
    await expect(control).toHaveAttribute('data-lifted', '');
    await page.mouse.move(start.x - 27, start.y, { steps: 7 });
    await expect(control).toHaveAttribute('aria-checked', 'true');
  } finally {
    await page.mouse.up();
  }
  await expect(control).toHaveAttribute('aria-checked', 'false');
  await expect(control).not.toHaveAttribute('data-lifted', '');
});

test.describe('touch controls', () => {
  test.use({ hasTouch: true });

  test('Switch touch tap toggles once', async ({ page }) => {
    await page.goto('/docs/#switch');
    const control = example(page, 'switch', 'Controlled').getByRole('switch', { name: 'Example switch' });
    await expect(control).toHaveAttribute('aria-checked', 'true');
    await control.tap();
    await expect(control).toHaveAttribute('aria-checked', 'false');
    await expect(control).not.toHaveAttribute('data-lifted', '');
    await expect(control).toHaveAttribute('aria-checked', 'false');
  });
});

test('Slider uses native keyboard semantics, relative drag, numeric steps and clamps', async ({ page }) => {
  await page.goto('/docs/#slider');
  const sample = example(page, 'slider', 'Range, steps and colour');
  const slider = sample.getByRole('slider', { name: 'Temperature' });
  const track = sample.locator('.lg-slider:not([data-lg-copy])');
  await expect(slider).toHaveValue('20');
  await expect(slider).toHaveAttribute('min', '10');
  await expect(slider).toHaveAttribute('max', '30');
  await expect(slider).toHaveAttribute('step', '5');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('25');
  await slider.press('End');
  await expect(slider).toHaveValue('30');
  await slider.press('Home');
  await expect(slider).toHaveValue('10');

  const start = await point(track, 0.6);
  const travel = start.width - 38;
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  try {
    await expect(track).toHaveAttribute('data-lifted', '');
    await expect(slider).toHaveValue('10');
    await page.mouse.move(start.x - travel * 0.2, start.y, { steps: 4 });
    await expect(slider).toHaveValue('10');
    await page.mouse.move(start.x + travel * 0.28, start.y, { steps: 8 });
    await expect(slider).toHaveValue('15');
  } finally {
    await page.mouse.up();
  }
  await expect(slider).toHaveValue('15');
  await expect(track).not.toHaveAttribute('data-dragging', '');
  await expect(track).not.toHaveAttribute('data-lifted', '');
});

test('Control Center block keeps continuous input and a rounded visual readout', async ({ page }) => {
  await page.goto('/docs/#slider');
  const sample = example(page, 'slider', 'Control Center block');
  const slider = sample.getByRole('slider', { name: 'Display' });
  const track = sample.locator('.lg-slider--block');
  const readout = track.locator('.lg-slider__block-content:not(.lg-slider__block-content--lit) .lg-slider__value');

  await expect(slider).toHaveValue('64');
  await expect(slider).toHaveAttribute('step', 'any');
  await expect(track.locator(':scope > .lg-slider__thumb-slot > .lg-slider__thumb')).toHaveCount(0);
  await expect(readout).toHaveText('64');

  const start = await point(track);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  try {
    await page.mouse.move(start.x + start.width * 0.117, start.y);
    await expect(slider).not.toHaveValue('64');
  } finally {
    await page.mouse.up();
  }
  const value = Number(await slider.inputValue());
  expect(value).toBeGreaterThan(74);
  expect(value).toBeLessThan(77);
  expect(Number.isInteger(value)).toBe(false);
  await expect(readout).toHaveText(String(Math.round(value)));
});

test('switch and slider retain canonical control and lens dimensions', async ({ page }) => {
  await page.goto('/docs/#switch');
  const control = example(page, 'switch', 'Controlled').getByRole('switch', { name: 'Example switch' });
  await expect(control).toHaveCSS('width', '64px');
  await expect(control).toHaveCSS('height', '28px');
  await expect(control.locator(':scope > .lg-switch__thumb')).toHaveCSS('width', '58px');
  await expect(control.locator(':scope > .lg-switch__thumb')).toHaveCSS('height', '38px');

  const track = example(page, 'slider', 'Track with a lens thumb').locator('.lg-slider:not([data-lg-copy])');
  await expect(track).toHaveCSS('height', '38px');
  await expect(track.locator(':scope > .lg-slider__thumb-slot > .lg-slider__thumb')).toHaveCSS('width', '58px');
  await expect(track.locator(':scope > .lg-slider__thumb-slot > .lg-slider__thumb')).toHaveCSS('height', '38px');
  await expect(example(page, 'slider', 'Control Center block').locator('.lg-slider--block')).toHaveCSS('height', '52px');
});

test('reduced motion switches the slider lens without spring frames', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/docs/#slider');
  const sample = example(page, 'slider', 'Track with a lens thumb');
  const slider = sample.getByRole('slider', { name: 'Volume' });
  const track = sample.locator('.lg-slider:not([data-lg-copy])');
  const start = await point(track);
  await track.evaluate((element: HTMLElement) => {
    element.addEventListener('pointerdown', () => {
      element.setAttribute('data-test-lift-on-press', element.style.getPropertyValue('--lg-lift'));
    }, { once: true });
  });
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  try {
    await expect(track).toHaveAttribute('data-test-lift-on-press', '1');
    await expect(slider).toHaveValue('40');
  } finally {
    await page.mouse.up();
  }
  await expect(track).not.toHaveAttribute('data-lifted', '');
});

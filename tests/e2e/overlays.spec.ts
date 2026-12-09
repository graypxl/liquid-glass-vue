import { expect, test, type Locator, type Page } from '@playwright/test';

async function openMenu(trigger: Locator, menu: Locator) {
  await trigger.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(menu).toHaveCSS('opacity', '1');
  await expect(menu).toHaveCSS('filter', 'none');
}

async function centerOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('The pointer target must have a visible box');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await page.mouse.up();
}

const sheetTopFraction = (dialog: Locator) => dialog.evaluate(element => {
  const layer = element.parentElement!.getBoundingClientRect();
  return (element.getBoundingClientRect().top - layer.top) / layer.height;
});

test('menu morphs from its trigger, announces choices, and restores keyboard focus', async ({ page }) => {
  await page.goto('/docs/#menu');
  const example = page.locator('#menu [data-example="Choices with a checkmark"]');
  const trigger = example.getByRole('button', { name: 'Sort by' });
  const menu = example.getByRole('menu', { name: 'Sort by' });
  const date = menu.getByRole('menuitemradio', { name: 'Date' });
  const name = menu.getByRole('menuitemradio', { name: 'Name' });

  await openMenu(trigger, menu);
  await expect(menu).toHaveCSS('width', '230px');
  await expect(trigger).toHaveCSS('height', '44px');
  await expect(date).toBeFocused();
  await expect(date).toHaveAttribute('aria-checked', 'true');
  await expect(name).toHaveAttribute('aria-checked', 'false');
  await name.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await openMenu(trigger, menu);
  await expect(name).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await openMenu(trigger, menu);
  await example.getByRole('heading', { name: 'Choices with a checkmark' }).click();
  await expect(menu).toHaveCount(0);
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('menu commits the radio item beneath the pointer on release', async ({ page }) => {
  await page.goto('/docs/#menu');
  const example = page.locator('#menu [data-example="Choices with a checkmark"]');
  const trigger = example.getByRole('button', { name: 'Sort by' });
  const menu = example.getByRole('menu', { name: 'Sort by' });
  await openMenu(trigger, menu);

  const from = await centerOf(menu.getByRole('menuitemradio', { name: 'Date' }));
  const target = menu.getByRole('menuitemradio', { name: 'Size' });
  const to = await centerOf(target);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
  try {
    await expect(target).toHaveAttribute('data-active', '');
    await expect(target).toHaveAttribute('aria-checked', 'false');
  } finally {
    await page.mouse.up();
  }
  await expect(menu).toHaveCount(0);
  await openMenu(trigger, menu);
  await expect(target).toHaveAttribute('aria-checked', 'true');
});

test('start-aligned menu retains the small trigger and configured panel width', async ({ page }) => {
  await page.goto('/docs/#menu');
  const example = page.locator('#menu [data-example="Placement and size"]');
  const trigger = example.getByRole('button', { name: 'More' });
  const menu = example.getByRole('menu', { name: 'More' });
  await openMenu(trigger, menu);
  await expect(trigger).toHaveCSS('height', '36px');
  await expect(menu).toHaveCSS('width', '260px');
  await expect(example.locator('.lg-menu-anchor')).toHaveAttribute('data-align', 'start');
  await expect(example.locator('.lg-menu')).toHaveCSS('transform-origin', '0px 0px');
  await expect(menu.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-destructive', '');
});

test('contained sheet teleports into the frame and dismisses through the local scrim', async ({ page }) => {
  await page.goto('/docs/#sheet');
  const example = page.locator('#sheet [data-example="Inside a container"]');
  const opener = example.getByRole('button', { name: 'Inside this box' });
  const frame = example.locator('.docs__preview-frame');
  const dialog = frame.getByRole('dialog', { name: 'Inside this box' });
  const overflowBefore = await page.locator('body').evaluate(body => body.style.overflow);
  await opener.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await opener.focus();
  await opener.press('Enter');
  await expect(dialog).toBeFocused();
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(frame.locator(':scope > .lg-sheet-layer')).toHaveCSS('position', 'absolute');
  await expect(frame.locator('.lg-sheet__scrim')).toHaveCSS('opacity', '1');
  expect(await page.locator('body').evaluate(body => body.style.overflow)).toBe(overflowBefore);

  const box = await frame.boundingBox();
  if (!box) throw new Error('The preview frame must be visible');
  await page.mouse.click(box.x + box.width * 0.04, box.y + box.height * 0.05);
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('sheet snaps to the large detent, survives cancellation, and dismisses on a downward drag', async ({ page }) => {
  await page.goto('/docs/#sheet');
  const example = page.locator('#sheet [data-example="Half height, then full screen"]');
  const opener = example.getByRole('button', { name: 'Comments' });
  const dialog = example.getByRole('dialog', { name: 'Comments' });
  const grabber = dialog.locator('.lg-sheet__grabber-zone');
  await opener.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await opener.click();
  await expect(dialog).toBeVisible();
  await expect.poll(() => sheetTopFraction(dialog)).toBeCloseTo(0.5, 2);

  const frameHeight = await dialog.evaluate(element => element.parentElement!.clientHeight);
  const medium = await centerOf(grabber);
  await drag(page, medium, { ...medium, y: medium.y - frameHeight * 0.45 });
  await expect(dialog).toHaveAttribute('data-raised', '');
  await expect.poll(() => sheetTopFraction(dialog)).toBeLessThan(0.04);

  await grabber.evaluate((element, height) => {
    const box = element.getBoundingClientRect();
    const init = { pointerId: 71, isPrimary: true, bubbles: true, pointerType: 'touch', button: 0, clientX: box.x + box.width / 2 };
    element.dispatchEvent(new PointerEvent('pointerdown', { ...init, clientY: box.y }));
    element.dispatchEvent(new PointerEvent('pointermove', { ...init, clientY: box.y + height * 0.8 }));
    element.dispatchEvent(new PointerEvent('pointercancel', { ...init, clientY: box.y + height * 0.8 }));
  }, frameHeight);
  await expect(dialog).toHaveAttribute('data-raised', '');

  const large = await centerOf(grabber);
  await drag(page, large, { ...large, y: large.y + frameHeight * 0.85 });
  await expect(dialog).toHaveCount(0);
});

test('viewport sheets reopen during close and release the body lock in stack order', async ({ page }) => {
  await page.goto('/testing/');
  const opener = page.locator('#open-fit-sheet');
  const fit = page.getByRole('dialog', { name: 'Viewport sheet' });
  const stacked = page.getByRole('dialog', { name: 'Stacked sheet' });
  const body = page.locator('body');
  await body.evaluate(element => { element.style.overflow = 'clip'; });
  await opener.focus();
  await opener.press('Enter');
  await expect(fit).toBeFocused();
  await expect.poll(() => sheetTopFraction(fit)).toBeLessThan(0.9);
  await expect(body).toHaveCSS('overflow', 'hidden');

  const previous = await fit.elementHandle();
  await page.evaluate(() => window.setTestSheet('fit', false));
  await expect.poll(() => sheetTopFraction(fit)).toBeGreaterThan(0.92);
  await page.evaluate(() => window.setTestSheet('fit', true));
  await expect.poll(() => sheetTopFraction(fit)).toBeLessThan(0.9);
  expect(await fit.evaluate((element, original) => element === original, previous)).toBe(true);

  await page.evaluate(() => window.setTestSheet('stacked', true));
  await expect(stacked).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(stacked).toHaveCount(0);
  await expect(fit).toBeFocused();
  await expect(body).toHaveCSS('overflow', 'hidden');

  await page.keyboard.press('Escape');
  await expect(fit).toHaveCount(0);
  await expect(body).toHaveCSS('overflow', 'clip');
  await expect(opener).toBeFocused();
});

import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { sheetTopFraction } from './sheet-geometry';

const { name: packageName } = JSON.parse(readFileSync(new URL('../../packages/vue/package.json', import.meta.url), 'utf8')) as { name: string };

test.use({ colorScheme: 'light', viewport: { width: 1440, height: 1000 } });

test('the homepage and documentation show and copy public npm installation', async ({ page, request }) => {
  const command = `npm install ${packageName}`;
  const npm = `https://www.npmjs.com/package/${packageName}`;
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
  });

  await page.goto('/');
  const hero = page.locator('.hero');
  await expect(hero.locator('.install__command code')).toHaveText(command);
  await hero.getByRole('button', { name: 'Copy install command' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', command);
  await hero.getByRole('button', { name: 'Copy setup prompt for AI agents' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', new RegExp(command));
  await expect(hero.getByRole('link', { name: 'npm', exact: true })).toHaveAttribute('href', npm);
  await expect(hero.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/graypxl/liquid-glass-vue');

  const install = page.locator('#install');
  await expect(install.locator('.install__command code')).toHaveText(command);
  await expect(install.getByRole('link', { name: 'npm', exact: true })).toHaveAttribute('href', npm);
  await expect(install.locator('.install__links')).toHaveCSS('column-gap', '12px');
  await expect(install.getByRole('link', { name: 'Documentation' })).toHaveCSS('padding-right', '12px');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const labelTops = await install.locator('.install__links > a').evaluateAll(links => links.map(link => {
    const label = link.querySelector('.lg-button__label') ?? link;
    const range = new Range();
    range.selectNodeContents(label);
    return range.getBoundingClientRect().top;
  }));
  expect(labelTops).toHaveLength(3);
  expect(Math.max(...labelTops) - Math.min(...labelTops)).toBeLessThanOrEqual(0.5);
  await expect(page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'npm', exact: true })).toHaveAttribute('href', npm);
  await expect(page.getByRole('contentinfo')).toContainText('MIT License · © 2026 · Not affiliated with Apple Inc.');
  await install.getByRole('link', { name: 'Documentation' }).click();
  const guide = page.locator('#quick-start');
  await expect(guide.getByText(command, { exact: true })).toBeVisible();
  await guide.getByRole('button', { name: 'Copy install command' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', command);
  await expect(page.getByRole('navigation', { name: 'Documentation' }).getByRole('link', { name: 'npm', exact: true })).toHaveAttribute('href', npm);

  const markdown = await request.get('/docs.md');
  expect(markdown.ok()).toBe(true);
  const text = await markdown.text();
  expect(text).toContain(command);
  expect(text).toContain(npm);
  expect(text).not.toContain('.tgz');
});

test('homepage anchors, documentation, and standalone playground open the local pages', async ({ page }) => {
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1, name: 'Liquid Glass for Website with Vue 3', exact: true });
  await expect(title).toBeVisible();

  const nav = page.getByRole('navigation', { name: 'Sections' });
  await nav.getByRole('link', { name: 'Components' }).click();
  await expect(page).toHaveURL(/#components$/);
  await expect(page.getByRole('heading', { name: 'Components', exact: true })).toBeInViewport();
  await nav.getByRole('link', { name: 'Playground' }).click();
  await expect(page).toHaveURL(/#refraction$/);
  await expect(page.getByRole('heading', { name: 'Playground', exact: true })).toBeInViewport();

  await page.locator('.hero__ctas').getByRole('link', { name: 'Documentation' }).click();
  await expect(page.getByRole('navigation', { name: 'Documentation', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Vue 3 playground', exact: true }).click();
  await expect(page).toHaveURL(url => /^\/playground\/?$/.test(url.pathname));
  await expect(page.getByTestId('glass-showcase')).toBeVisible();
  await page.goBack();
  await page.getByRole('link', { name: 'Live demo' }).click();
  await expect(page).toHaveURL(url => url.pathname === '/');
  await expect(title).toBeVisible();
});

test('the centered phone changes tabs and shares its preview theme with both decorative phones', async ({ page }) => {
  await page.goto('/');
  const preview = page.getByTestId('landing-preview');
  const ghosts = preview.locator('.device--ghost[inert]');
  const phone = preview.getByTestId('glass-showcase');
  await expect(ghosts).toHaveCount(2);
  const tabs = phone.getByRole('tablist', { name: 'App navigation', exact: true });
  const home = tabs.getByRole('tab', { name: 'Home', exact: true });
  const archive = tabs.getByRole('tab', { name: 'Archive', exact: true });

  await expect(home).toHaveAttribute('aria-selected', 'true');
  await home.scrollIntoViewIfNeeded();
  const from = await home.boundingBox();
  const to = await archive.boundingBox();
  if (!from || !to) throw new Error('Expected visible phone navigation');
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await expect(home).toHaveAttribute('aria-selected', 'true');
  await page.mouse.up();
  await expect(archive).toHaveAttribute('aria-selected', 'true');

  await phone.getByRole('switch', { name: 'Phone mockup dark mode' }).click();
  await expect(phone).toHaveAttribute('data-theme', 'dark');
  await expect(preview.locator('.device--ghost[data-theme="dark"]')).toHaveCount(2);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the eight source-layout gallery tiles expose configuration and copy runnable Vue examples', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
  });
  await page.goto('/#components');
  await expect(page.locator('#components > article')).toHaveCount(8);
  const toggle = page.locator('[data-tile="Switch"]');
  const wifi = toggle.getByRole('switch', { name: 'Wi-Fi', exact: true });
  await expect(wifi).toHaveAttribute('aria-checked', 'true');
  await wifi.click();
  await expect(wifi).toHaveAttribute('aria-checked', 'false');

  const tabBar = page.locator('[data-tile="Tab Bar"]');
  await tabBar.getByRole('tablist', { name: 'Tabs', exact: true }).getByRole('tab', { name: '6', exact: true }).click();
  const tabPreview = tabBar.getByRole('tablist', { name: 'App navigation' });
  await expect(tabPreview.getByRole('tab')).toHaveCount(6);
  await tabBar.getByRole('tab', { name: 'Tabs + Button' }).click();
  await expect(tabPreview.getByRole('tab')).toHaveCount(6);
  await expect(tabBar.getByRole('button', { name: 'Search', exact: true })).toBeVisible();
  await tabBar.getByRole('button', { name: 'Copy Tab Bar code' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', /v-model:active-index/);
});

test('the responsive homepage fits both narrow viewports including its native video', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/');
  const phone = page.getByTestId('landing-preview').getByTestId('glass-showcase');
  await expect(phone).toBeVisible();

  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 820 });
    await expect.poll(() => page.evaluate(() => (
      document.documentElement.scrollWidth - document.documentElement.clientWidth
    ))).toBeLessThanOrEqual(1);
    const bounds = await phone.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    await expect(page.locator('#demo video')).toBeVisible();
  }
});

test('Playground keeps wallpaper dates inside their card across layout breakpoints', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 735, height: 1000 });
  await page.goto('/#refraction');
  const playground = page.locator('.playground');
  const wallpapers = playground.getByRole('list', { name: 'Wallpapers' });
  await expect(wallpapers.getByRole('listitem')).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  for (const width of [320, 520, 521, 735, 920, 921, 1200]) {
    await page.setViewportSize({ width, height: 1000 });
    const layout = await playground.evaluate(container => {
      const stage = container.closest('.lens-demo')!.getBoundingClientRect();
      const card = container.querySelector('.playground__panel--menu')!.getBoundingClientRect();
      const dates = [...container.querySelectorAll('.playground__list small')];
      return {
        columns: getComputedStyle(container).gridTemplateColumns.split(' ').length,
        clipped: dates.filter(date => {
          const { left, right } = date.getBoundingClientRect();
          return left < Math.max(card.left, stage.left) || right > Math.min(card.right, stage.right);
        }).map(date => date.textContent),
      };
    });
    expect(layout, `${width}px viewport`).toEqual({ columns: width <= 920 ? 1 : 2, clipped: [] });
  }

  await page.setViewportSize({ width: 735, height: 1000 });
  await playground.getByRole('button', { name: 'Playground menu' }).click();
  await page.getByRole('menuitemradio', { name: 'Newest first' }).click();
  await expect(wallpapers.getByRole('listitem').first()).toContainText('Basalt');
  await playground.getByRole('button', { name: 'Open playground sheet' }).click();
  const sheet = page.getByRole('dialog', { name: 'Playground sheet' });
  await expect(sheet).toBeVisible();
  await expect.poll(() => sheetTopFraction(sheet)).toBeCloseTo(0.5, 2);
  const done = sheet.getByRole('button', { name: 'Done' });
  await expect(done).toBeInViewport();
  await done.click();
  await expect(sheet).toHaveCount(0);
});

test('Playground fits five labeled tabs and the detached search control on phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/#refraction');
  const counts = page.getByRole('tablist', { name: 'Number of tabs' });
  const nav = page.getByRole('tablist', { name: 'Playground navigation' });
  await counts.getByRole('tab', { name: '5', exact: true }).click();
  const split = page.getByRole('switch', { name: 'Tabs + Button' });
  await expect(split).toHaveAttribute('aria-checked', 'false');
  await split.click();
  await expect(split).toHaveAttribute('aria-checked', 'true');
  await expect(nav.getByRole('tab')).toHaveCount(5);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await nav.evaluate(bar => {
      const bounds = bar.getBoundingClientRect();
      const labels = [...bar.querySelectorAll(':scope > [role="tab"] > .lg-nav__label')]
        .map(label => label.getBoundingClientRect());
      return Math.max(0, ...labels.flatMap(({ left, right }, index) => [
        bounds.left - left, right - bounds.right,
        index ? labels[index - 1].right - left : 0,
      ]));
    });
    expect(overflow, `${width}px tab labels`).toBeLessThanOrEqual(0.5);
    const controlOverflow = await counts.evaluate(track => (
      track.getBoundingClientRect().right - track.closest('.setting')!.getBoundingClientRect().right
    ));
    expect(controlOverflow, `${width}px tab count`).toBeLessThanOrEqual(0.5);
  }

  await nav.getByRole('tab', { name: 'Profile' }).click();
  await expect(nav.getByRole('tab', { name: 'Profile' })).toHaveAttribute('aria-selected', 'true');
});

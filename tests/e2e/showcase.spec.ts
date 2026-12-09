import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';

test.use({
  colorScheme: 'light',
  screenshot: 'only-on-failure',
  viewport: { width: 1365, height: 900 },
});

const uni = new URL(process.env.GLASS_UNI_TEST_URL ?? 'http://127.0.0.1:4372/');
uni.hash = '/pages/showcase/index';

const targets = [
  { name: 'Vue playground', url: '/playground/' },
  { name: 'uni-app H5 showcase', url: uni.href },
];

async function openShowcase(page: Page, url: string) {
  await page.goto(url);
  const scene = page.getByTestId('glass-showcase');
  await expect(scene).toBeVisible();
  return scene;
}

function dock(scene: Locator) {
  return scene.getByRole('tablist', { name: 'App navigation', exact: true });
}

function tab(scene: Locator, name: 'Home' | 'Archive' | 'Search') {
  return dock(scene).getByRole('tab', { name, exact: true });
}

function searchField(scene: Locator) {
  return scene.getByRole('searchbox', { name: 'Search everything', exact: true });
}

function button(scene: Locator, name: string) {
  return scene.getByRole('button', { name, exact: true });
}

async function expectImageLoaded(image: Locator) {
  await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
}

async function expectSearchLanding(scene: Locator) {
  await expect(tab(scene, 'Search')).toHaveAttribute('aria-selected', 'true');
  await expect(scene.getByRole('heading', { name: 'Search', exact: true })).toBeVisible();
  await expect(scene.getByRole('heading', { name: 'Recent', exact: true })).toBeVisible();
  await expect(scene.getByRole('heading', { name: 'Browse', exact: true })).toBeVisible();
  await expect(scene.locator('.page__chips button')).toHaveText(['LA', 'Sunset mix', 'Budget', 'Slate']);
  await expect(scene.locator('.page__browse button')).toHaveText(['Photos', 'Music', 'Mood boards']);
  for (const name of ['Photos', 'Music', 'Mood boards']) {
    await expectImageLoaded(button(scene, name).locator('img'));
  }
}

async function expectCleanFocus(field: Locator) {
  await expect(field).toBeFocused();
  await expect(field).toHaveCSS('outline-style', 'none');
  await expect(field).toHaveCSS('border-top-width', '0px');
  await expect(field).toHaveCSS('box-shadow', 'none');
}

async function expectDesktopGeometry(page: Page, scene: Locator) {
  const screen = await page.getByTestId('phone-screen').boundingBox();
  const navigation = await dock(scene).boundingBox();
  if (!screen || !navigation) throw new Error('Expected the phone screen and dock to be visible');
  expect(screen.width).toBeCloseTo(380, 0);
  expect(navigation.width).toBeCloseTo(258, 0);
  expect(navigation.height).toBeCloseTo(68, 0);

  const tiles = [
    { name: 'Photos', x: 16, width: 168 },
    { name: 'Music', x: 196, width: 168 },
    { name: 'Mood boards', x: 16, width: 348 },
  ];
  for (const { name, x, width } of tiles) {
    const tile = await button(scene, name).boundingBox();
    if (!tile) throw new Error(`Expected the ${name} tile to be visible`);
    expect(Math.abs(tile.x - screen.x - x), `${name} offset`).toBeLessThanOrEqual(1);
    expect(tile.width, `${name} width`).toBeCloseTo(width, 0);
    expect(tile.height, `${name} height`).toBeCloseTo(104, 0);
  }
}

async function capture(page: Page, info: TestInfo, name: string) {
  if (process.env.GLASS_CAPTURE_SHOWCASE !== '1') return;
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const path = info.outputPath(name + '.png');
  await page.screenshot({ path, animations: 'disabled', caret: 'hide', scale: 'css' });
  await info.attach(name, { path, contentType: 'image/png' });
}

for (const target of targets) {
  test.describe(target.name, () => {
    test('short desktop viewports fit the phone while Archive scrolls internally', async ({ page }) => {
      await page.setViewportSize({ width: 1512, height: 801 });
      const scene = await openShowcase(page, target.url);
      const frame = page.locator('.phone-playground .device');
      const expectPhoneToFit = async () => {
        await expect(frame).toBeInViewport({ ratio: 1 });
        await expect(dock(scene)).toBeInViewport({ ratio: 1 });
        await expect.poll(() => page.evaluate(() => {
          const root = document.scrollingElement!;
          return { overflow: root.scrollHeight - root.clientHeight, offset: root.scrollTop };
        })).toEqual({ overflow: 0, offset: 0 });
      };

      await expectPhoneToFit();
      await page.setViewportSize({ width: 1280, height: 720 });
      await expectPhoneToFit();

      const archive = tab(scene, 'Archive');
      await archive.click();
      await expect(archive).toHaveAttribute('aria-selected', 'true');
      const feed = scene.locator('.device__feed');
      await feed.hover();
      await page.mouse.wheel(0, 400);
      await expect.poll(() => feed.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
      await expectPhoneToFit();
    });

    test('Search restores the original recent and browse content after a query', async ({ page }, info) => {
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      const scene = await openShowcase(page, target.url);
      await expectSearchLanding(scene);
      await expectDesktopGeometry(page, scene);
      const search = searchField(scene);
      await expect(search).toHaveValue('');
      await capture(page, info, 'search-light');

      await search.click();
      await expectCleanFocus(search);
      await capture(page, info, 'search-focused');
      await search.fill('  BUDGET  ');
      await expect(scene.getByText('August budget', { exact: true })).toBeVisible();
      await expect(button(scene, 'Budget')).toHaveCount(0);

      await search.fill('zzzz-unmatched');
      await expect(scene.getByText('No results for “zzzz-unmatched”', { exact: true })).toBeVisible();
      await button(scene, 'Clear').click();
      await expect(search).toHaveValue('');
      await expectCleanFocus(search);
      await expectSearchLanding(scene);

      await button(scene, 'LA').click();
      await expect(search).toHaveValue('LA');
      await expect(scene.getByText('Weekend in LA', { exact: true })).toBeVisible();
      await button(scene, 'Clear').click();
      await button(scene, 'Photos').click();
      await expect(search).toHaveValue('photos');
      await expect(scene.getByText('Downtown LA photos', { exact: true })).toBeVisible();
      expect(errors).toEqual([]);
    });

    test('Home and Archive support keyboard navigation, drag, and palette saving', async ({ page }, info) => {
      const scene = await openShowcase(page, target.url);
      const home = tab(scene, 'Home');
      const archive = tab(scene, 'Archive');
      const search = tab(scene, 'Search');
      await home.click();
      await expect(home).toHaveAttribute('aria-selected', 'true');
      await expect(scene.getByRole('img', { name: 'Focus timer, 45 minutes' })).toBeVisible();
      await capture(page, info, 'home-light');
      const lena = scene.getByRole('button', { name: /^Lena/ });
      const unread = lena.locator('[aria-label="Unread"]');
      await expect(unread).toBeVisible();
      await lena.click();
      await expect(unread).toHaveCount(0);

      await home.press('ArrowRight');
      await expect(archive).toHaveAttribute('aria-selected', 'true');
      await expect(archive).toBeFocused();
      await expect(scene.getByRole('heading', { name: 'Archive', exact: true })).toBeVisible();
      const saved = scene.getByRole('heading', { name: 'Saved palettes 2', exact: true });
      await expect(saved).toBeVisible();
      const restore = button(scene, 'Restore Downtown LA photos');
      await restore.click();
      await expect(restore).toHaveCount(0);

      await archive.press('Home');
      await expect(home).toHaveAttribute('aria-selected', 'true');
      await expect(home).toBeFocused();
      const from = await home.boundingBox();
      const to = await search.boundingBox();
      if (!from || !to) throw new Error('Expected visible Home and Search tabs');
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await page.mouse.down();
      try {
        await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
        await expect(dock(scene)).toHaveAttribute('data-lifted', '');
        await expect(home).toHaveAttribute('aria-selected', 'true');
      } finally {
        await page.mouse.up();
      }
      await expectSearchLanding(scene);
      await expectCleanFocus(searchField(scene));

      await button(scene, 'Slate').click();
      await button(scene, 'Open Slate palette').click();
      await expect(button(scene, 'Back')).toBeVisible();
      await button(scene, 'Save').click();
      await expect(button(scene, 'Saved')).toBeVisible();
      await button(scene, 'Show in Archive').click();
      await expect(archive).toHaveAttribute('aria-selected', 'true');
      await expect(scene.getByRole('heading', { name: 'Saved palettes 3', exact: true })).toBeVisible();
      await expect(button(scene, 'Open Slate palette')).toBeVisible();
      await expect(button(scene, 'Unsave Slate palette')).toHaveAttribute('aria-pressed', 'true');
      await capture(page, info, 'archive-saved');
    });

    test('Home loads all six widgets, clips the last column, and resets unread activity on return', async ({ page }, info) => {
      const scene = await openShowcase(page, target.url);
      const home = tab(scene, 'Home');
      await home.click();
      await expect(home).toHaveAttribute('aria-selected', 'true');
      await expect(scene.locator('.device__brand')).toHaveText('Home');

      const widgets = scene.locator('.home__grid');
      const focus = widgets.getByRole('img', { name: 'Focus timer, 45 minutes' });
      const rings = widgets.getByRole('img', { name: '8,240 steps today, 82% of goal' });
      const calories = widgets.getByRole('img', { name: '1,847 calories burned today' });
      const album = widgets.getByRole('img', { name: 'Los Angeles album, 18 photos' });
      const nextUp = widgets.getByRole('img', { name: 'Next up: a first look with the team' });
      const recording = widgets.getByRole('img', { name: 'Recording, 2 hours 30 minutes' });
      await expect(widgets.getByRole('img')).toHaveCount(6);
      for (const picture of [focus, calories, nextUp, recording, album.locator('img')]) {
        await expectImageLoaded(picture);
      }
      await expect(rings.locator('circle[stroke-dasharray]')).toHaveCount(3);
      await expect(rings.getByText('8,240 steps', { exact: true })).toHaveCount(1);
      await expect(album.getByText('18 photos', { exact: true })).toBeVisible();

      const screen = await page.getByTestId('phone-screen').boundingBox();
      const second = await calories.boundingBox();
      const next = await nextUp.boundingBox();
      const last = await recording.boundingBox();
      const navigation = await dock(scene).boundingBox();
      if (!screen || !second || !next || !last || !navigation) throw new Error('Expected Home widgets and navigation');
      const screenRight = screen.x + screen.width;
      expect(second.x + second.width).toBeLessThan(screenRight);
      for (const clipped of [next, last]) {
        expect(clipped.x).toBeLessThan(screenRight);
        expect(clipped.x + clipped.width).toBeGreaterThan(screenRight);
      }
      expect(next.x).toBeCloseTo(last.x, 0);
      expect(navigation.x + navigation.width / 2).toBeCloseTo(screen.x + screen.width / 2, 0);
      expect(screen.y + screen.height - navigation.y - navigation.height).toBeCloseTo(26, 0);
      await expect(scene.locator('.device__feed')).toHaveCSS('overflow-x', 'clip');

      const list = scene.locator('.home__list');
      await expect(list).toHaveCSS('mask-image', /linear-gradient/);
      await expect(list.locator('strong')).toHaveText(['Lena', 'Weekends', 'Movie night', 'Weekend in LA', 'Bills & Subscriptions']);
      await expect(list.locator('.home__time')).toHaveText(['2m', '20m', '1h', '3h', '5h']);
      await expect(list.locator('[aria-label="Unread"]')).toHaveCount(2);
      await capture(page, info, 'home-widgets');
      const lena = list.getByRole('button', { name: /^Lena/ });
      const weekends = list.getByRole('button', { name: /^Weekends/ });
      const unreadText = '[aria-label="Unread"]';
      await expect(lena.locator(unreadText)).toHaveCount(1);
      await expect(weekends.locator(unreadText)).toHaveCount(1);
      await lena.click();
      await expect(lena.locator(unreadText)).toHaveCount(0);
      await expect(weekends.locator(unreadText)).toHaveCount(1);
      await weekends.press('Space');
      await expect(list.locator(unreadText)).toHaveCount(0);
      await home.press('ArrowRight');
      await expect(tab(scene, 'Archive')).toHaveAttribute('aria-selected', 'true');
      await tab(scene, 'Archive').press('ArrowLeft');
      await expect(home).toHaveAttribute('aria-selected', 'true');
      await expect(lena.locator(unreadText)).toHaveCount(1);
      await expect(weekends.locator(unreadText)).toHaveCount(1);
    });

    test('Archive renders the original palettes and records, then resets restored rows on return', async ({ page }, info) => {
      const scene = await openShowcase(page, target.url);
      const archive = tab(scene, 'Archive');
      await archive.click();
      await expect(archive).toHaveAttribute('aria-selected', 'true');
      await expect(scene.getByRole('heading', { name: 'Saved palettes 2', exact: true })).toBeVisible();
      const ocean = button(scene, 'Open Ocean palette');
      const indigo = button(scene, 'Open Indigo palette');
      await expect(ocean).toHaveCSS('background-color', 'rgb(49, 126, 171)');
      await expect(indigo).toHaveCSS('background-color', 'rgb(89, 107, 155)');
      const screen = await page.getByTestId('phone-screen').boundingBox();
      const oceanBox = await ocean.boundingBox();
      const indigoBox = await indigo.boundingBox();
      if (!screen || !oceanBox || !indigoBox) throw new Error('Expected both saved palette cards');
      expect(oceanBox.x - screen.x).toBeCloseTo(16, 0);
      expect(indigoBox.x - screen.x).toBeCloseTo(196, 0);
      expect(oceanBox.y).toBeCloseTo(indigoBox.y, 0);
      for (const palette of [oceanBox, indigoBox]) {
        expect(palette.width).toBeCloseTo(168, 0);
        expect(palette.height).toBeCloseTo(180, 0);
      }

      const groups = [
        { title: 'This week', records: [
          ['Downtown LA photos', '18 photos · Sat'],
          ['Road trip mix', '24 songs · Thu'],
        ] },
        { title: 'September', records: [
          ['Mood board', 'Collection · 14 Sep'],
          ['August budget', 'Spreadsheet · 2 Sep'],
          ['Movie list', 'Watchlist · 21 Sep'],
        ] },
      ];
      for (const { title, records } of groups) {
        const group = scene.locator('section').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
        await expect(group.locator('li strong')).toHaveText(records.map(([name]) => name));
        for (const [name, meta] of records) {
          const record = group.getByRole('listitem').filter({ hasText: name });
          await expect(record.getByText(meta, { exact: true })).toBeVisible();
          await expect(button(record, `Restore ${name}`)).toBeEnabled();
          await expectImageLoaded(record.locator('img'));
        }
      }
      await capture(page, info, 'archive-initial');
      for (const { title, records } of groups) {
        for (const [name] of records) {
          const restore = button(scene, `Restore ${name}`);
          await restore.click();
          await expect(restore).toHaveCount(0);
        }
        await expect(scene.getByRole('heading', { name: title, exact: true })).toHaveCount(0);
      }
      const empty = scene.getByText("Everything's been restored.", { exact: true });
      await expect(empty).toBeVisible();
      await expect(ocean).toBeVisible();
      await expect(indigo).toBeVisible();

      await tab(scene, 'Home').click();
      await archive.click();
      await expect(empty).toHaveCount(0);
      await expect(scene.getByRole('button', { name: /^Restore / })).toHaveCount(5);
    });

    test('Archive saved palettes survive tab changes and reset on page reload', async ({ page }) => {
      const scene = await openShowcase(page, target.url);
      const archive = tab(scene, 'Archive');
      await archive.click();
      for (const name of ['Ocean', 'Indigo']) {
        const unsave = button(scene, `Unsave ${name} palette`);
        await expect(unsave).toHaveAttribute('aria-pressed', 'true');
        await unsave.click();
        await expect(button(scene, `Open ${name} palette`)).toHaveCount(0);
      }
      const empty = scene.getByText('Save a palette and it shows up here.', { exact: true });
      await expect(scene.getByRole('heading', { name: 'Saved palettes 0', exact: true })).toBeVisible();
      await expect(empty).toBeVisible();
      await expect(scene.getByRole('button', { name: /^Restore / })).toHaveCount(5);

      await tab(scene, 'Home').click();
      await archive.click();
      await expect(empty).toBeVisible();
      await tab(scene, 'Search').click();
      await button(scene, 'Slate').click();
      await button(scene, 'Save Slate palette').click();
      await expect(button(scene, 'Unsave Slate palette')).toHaveAttribute('aria-pressed', 'true');
      await button(scene, 'Close search').click();
      await expect(archive).toHaveAttribute('aria-selected', 'true');
      await expect(scene.getByRole('heading', { name: 'Saved palettes 1', exact: true })).toBeVisible();
      await expect(button(scene, 'Open Slate palette')).toBeVisible();

      await page.reload();
      await archive.click();
      await expect(scene.getByRole('heading', { name: 'Saved palettes 2', exact: true })).toBeVisible();
      await expect(button(scene, 'Open Ocean palette')).toBeVisible();
      await expect(button(scene, 'Open Indigo palette')).toBeVisible();
      await expect(button(scene, 'Open Slate palette')).toHaveCount(0);
    });

    test('phone theme follows OS preference and honors stored settings without overwriting them', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      const scene = await openShowcase(page, target.url);
      const appearance = scene.getByRole('switch', { name: 'Phone mockup dark mode', exact: true });
      await expect(appearance).toHaveAttribute('aria-checked', 'true');
      await expect(scene).toHaveAttribute('data-theme', 'dark');
      await expect(scene).toHaveCSS('transition-duration', /0\.4s/);

      await page.addInitScript(() => localStorage.setItem('lg-theme', 'light'));
      await page.reload();
      await expect(appearance).toHaveAttribute('aria-checked', 'false');
      await expect(scene).toHaveAttribute('data-theme', 'light');

      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
      await expect(scene).toHaveCSS('transition-duration', '0s');
      await appearance.click();
      await expect(appearance).toHaveAttribute('aria-checked', 'true');
      await expect(scene).toHaveCSS('background-color', 'rgb(0, 0, 0)');
      expect(await page.evaluate(() => localStorage.getItem('lg-theme'))).toBe('light');
    });

    test.describe('phone touch', () => {
      test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });

      test('theme, browsing and search dismissal respond to touch without horizontal overflow', async ({ page }, info) => {
        const scene = await openShowcase(page, target.url);
        await expectSearchLanding(scene);
        await expect(scene).toHaveAttribute('data-theme', 'light');
        const appearance = scene.getByRole('switch', { name: 'Phone mockup dark mode', exact: true });
        await expect(appearance).toHaveAttribute('aria-checked', 'false');
        await appearance.tap();
        await expect(appearance).toHaveAttribute('aria-checked', 'true');
        await expect(scene).toHaveAttribute('data-theme', 'dark');
        await capture(page, info, 'phone-search-dark');

        await tab(scene, 'Archive').tap();
        await expect(tab(scene, 'Archive')).toHaveAttribute('aria-selected', 'true');
        await expect(appearance).toHaveAttribute('aria-checked', 'true');
        await tab(scene, 'Search').tap();
        await button(scene, 'Music').tap();
        await expect(searchField(scene)).toHaveValue('mix');
        await expect(scene.getByText('Road trip mix', { exact: true })).toBeVisible();
        await button(scene, 'Close search').tap();
        await expect(tab(scene, 'Archive')).toHaveAttribute('aria-selected', 'true');
        await expect(searchField(scene)).toHaveCount(0);

        await appearance.tap();
        await expect(scene).toHaveAttribute('data-theme', 'light');
        await tab(scene, 'Home').tap();
        await expect(tab(scene, 'Home')).toHaveAttribute('aria-selected', 'true');

        const width = await page.evaluate(() => ({
          visible: window.innerWidth,
          content: document.documentElement.scrollWidth,
        }));
        expect(width.content).toBeLessThanOrEqual(width.visible + 1);
      });
    });
  });
}

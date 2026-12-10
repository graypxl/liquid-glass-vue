import { expect, test } from '@playwright/test';

test('the homepage carousel wraps in order in both directions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const preview = page.getByTestId('landing-preview');
  const center = preview.locator('[data-position="center"]');
  const left = preview.locator('.hero__preview-control--left');
  const right = preview.locator('.hero__preview-control--right');
  const sideLabels = {
    home: ['Show Music player', 'Show Photo editor'],
    music: ['Show Photo editor', 'Show Home'],
    photo: ['Show Home', 'Show Music player'],
  };

  async function expectLayout(demo: keyof typeof sideLabels) {
    const [leftLabel, rightLabel] = sideLabels[demo];
    await expect(center).toHaveAttribute('data-demo', demo);
    await expect(left).toHaveAccessibleName(leftLabel);
    await expect(right).toHaveAccessibleName(rightLabel);
  }

  await expectLayout('home');
  for (const demo of ['music', 'photo', 'home'] as const) {
    await left.click();
    await expectLayout(demo);
  }
  for (const demo of ['photo', 'music', 'home'] as const) {
    await right.click();
    await expectLayout(demo);
  }
});

test('homepage demo switching preserves Home and exposes one interactive phone', async ({ page }) => {
  await page.goto('/');
  const preview = page.getByTestId('landing-preview');
  const home = preview.locator('[data-demo="home"]');
  const music = preview.locator('[data-demo="music"]');
  const photo = preview.locator('[data-demo="photo"]');

  await expect(home).toHaveAttribute('data-position', 'center');
  const archive = home.getByRole('tab', { name: 'Archive', exact: true });
  await archive.click();
  await expect(archive).toHaveAttribute('aria-selected', 'true');

  await preview.getByRole('button', { name: 'Show Music player' }).press('Enter');
  await expect(music).toHaveAttribute('data-position', 'center');
  await expect(music).toBeFocused();
  await expect(home).toHaveAttribute('inert', '');
  await expect(photo).toHaveAttribute('inert', '');

  await preview.getByRole('button', { name: 'Show Photo editor' }).click();
  await expect(photo).toHaveAttribute('data-position', 'center');
  await expect(music).toHaveAttribute('inert', '');
  await preview.getByRole('button', { name: 'Show Home' }).click();
  await expect(home).toHaveAttribute('data-position', 'center');
  await expect(archive).toHaveAttribute('aria-selected', 'true');
  await expect(preview.locator('[data-position="center"]')).toHaveCount(1);
});

test('hover lifts only the indicated phone and leaves case selection to click', async ({ page }) => {
  await page.goto('/');
  const preview = page.getByTestId('landing-preview');
  const music = preview.locator('[data-demo="music"]');
  const photo = preview.locator('[data-demo="photo"]');
  const home = preview.locator('[data-demo="home"]');
  const switchToMusic = preview.getByRole('button', { name: 'Show Music player' });

  const initialTransform = await music.evaluate(phone => getComputedStyle(phone).transform);
  await switchToMusic.hover();
  await expect(music).toHaveCSS('opacity', '0.72');
  await expect(music).not.toHaveCSS('transform', initialTransform);
  await expect(photo).toHaveCSS('opacity', '0.58');
  await expect(home).toHaveAttribute('data-position', 'center');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(music).toHaveCSS('opacity', '0.58');
  await switchToMusic.click();
  await expect(music).toHaveAttribute('data-position', 'center');
});

test('music preview plays real tracks, seeks, and pauses when moved to the side', async ({ page }) => {
  await page.goto('/');
  const preview = page.getByTestId('landing-preview');
  await preview.getByRole('button', { name: 'Show Music player' }).click();

  const scene = preview.getByTestId('landing-music-scene');
  const player = scene.getByTestId('landing-music-player');
  const audio = scene.locator('audio');
  const lens = scene.getByTestId('landing-music-lens');
  await expect(preview.locator('[data-demo="music"]')).toHaveCSS('transform', 'none');
  const restingTop = (await lens.boundingBox())?.y;
  if (restingTop === undefined) throw new Error('Expected a visible lens');
  await lens.press('ArrowUp');
  await expect.poll(async () => (await lens.boundingBox())?.y ?? Infinity).toBeLessThan(restingTop - 5);
  const track = await player.getAttribute('data-track');
  const favorite = player.getByRole('button', { name: 'Favorite', exact: true });
  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await player.getByRole('button', { name: 'Repeat all', exact: true }).click();
  await expect(player.getByRole('button', { name: 'Repeat one', exact: true })).toBeVisible();
  await player.getByRole('button', { name: 'Repeat one', exact: true }).click();
  await expect(player.getByRole('button', { name: 'Repeat off', exact: true })).toBeVisible();

  await player.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(() => audio.evaluate(node => (node as HTMLAudioElement).currentTime)).toBeGreaterThan(0.1);

  const volume = player.getByRole('slider', { name: 'Volume', exact: true });
  await volume.press('Home');
  await expect.poll(() => audio.evaluate(node => (node as HTMLAudioElement).volume)).toBe(0);

  const seek = player.getByRole('slider', { name: 'Seek', exact: true });
  await player.getByRole('button', { name: 'Pause', exact: true }).click();
  await seek.press('Home');
  await seek.press('ArrowRight');
  await expect.poll(() => audio.evaluate(node => (node as HTMLAudioElement).currentTime)).toBeGreaterThan(0);

  await player.getByRole('button', { name: 'Next track' }).click();
  await expect(player).not.toHaveAttribute('data-track', track ?? '');
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await player.getByRole('button', { name: 'Shuffle', exact: true }).click();
  await expect(player.getByRole('button', { name: 'Shuffle', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const queue = player.getByRole('button', { name: 'Up next', exact: true });
  await queue.click();
  await expect(queue).toHaveAttribute('aria-expanded', 'true');
  await player.getByRole('button', { name: /Quiet Tide/ }).click();
  await expect(player).toHaveAttribute('data-track', 'quiet-tide');
  await expect(player).toHaveAttribute('data-state', 'playing');
  await preview.getByRole('button', { name: 'Show Home' }).click();
  await expect.poll(() => audio.evaluate(node => (node as HTMLAudioElement).paused)).toBe(true);
  await preview.getByRole('button', { name: 'Show Music player' }).click();
  await expect(player).toHaveAttribute('data-state', 'paused');
});

test('the music lens can cover playback controls and be picked up again', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const preview = page.getByTestId('landing-preview');
  await preview.getByRole('button', { name: 'Show Music player' }).click();

  const scene = preview.getByTestId('landing-music-scene');
  await scene.scrollIntoViewIfNeeded();
  const lens = scene.getByTestId('landing-music-lens');
  const optic = scene.getByTestId('landing-music-lens-optic');
  const player = scene.getByTestId('landing-music-player');
  const play = player.getByRole('button', { name: 'Play', exact: true });
  const source = await lens.boundingBox();
  const playBox = await play.boundingBox();
  if (!source || !playBox) throw new Error('Expected visible lens and Play button');

  const playX = playBox.x + playBox.width / 2;
  const playY = playBox.y + playBox.height / 2;
  await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
  await page.mouse.down();
  try {
    await page.mouse.move(playX, playY, { steps: 12 });
  } finally {
    await page.mouse.up();
  }

  const covered = await optic.boundingBox();
  if (!covered) throw new Error('Expected a visible lens');
  expect(Math.abs(covered.x + covered.width / 2 - playX)).toBeLessThan(4);
  expect(Math.abs(covered.y + covered.height / 2 - playY)).toBeLessThan(4);
  await page.mouse.click(playX, playY);
  await expect(player).toHaveAttribute('data-state', 'playing');

  const volume = player.locator('.music-player__volume:not([data-lg-copy])');
  const volumeBox = await volume.boundingBox();
  if (!volumeBox) throw new Error('Expected visible volume track');
  const volumeY = volumeBox.y + volumeBox.height / 2;
  const thumb = volumeBox.x + volumeBox.width * 0.69;
  const audio = scene.locator('audio');
  const oldVolume = await audio.evaluate(node => (node as HTMLAudioElement).volume);
  await page.mouse.move(thumb, volumeY);
  await page.mouse.down();
  try {
    await page.mouse.move(thumb - 62, volumeY, { steps: 8 });
  } finally {
    await page.mouse.up();
  }
  await expect.poll(() => audio.evaluate(node => (node as HTMLAudioElement).volume)).toBeLessThan(oldVolume);

  await page.mouse.move(playX, playY - 40);
  await page.mouse.down();
  try {
    await page.mouse.move(playX + 30, playY - 180, { steps: 10 });
  } finally {
    await page.mouse.up();
  }
  await expect.poll(async () => (await optic.boundingBox())?.y ?? Infinity).toBeLessThan(covered.y - 100);
});

test('320px photo preview compares edits and retains them after returning', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const preview = page.getByTestId('landing-preview');
  await preview.getByRole('button', { name: 'Show Photo editor' }).click();

  const photo = preview.getByTestId('landing-photo-demo');
  const exposure = photo.getByRole('slider', { name: 'Exposure', exact: true });
  const original = photo.getByRole('button', { name: 'Show original', exact: true });
  const image = photo.locator('.photo-demo__image');
  const initial = await exposure.inputValue();
  await exposure.press('ArrowRight');
  await expect(exposure).not.toHaveValue(initial);
  const edited = await exposure.inputValue();
  await expect(image).not.toHaveCSS('filter', 'none');
  await original.click();
  await expect(image).toHaveCSS('filter', 'none');

  await preview.getByRole('button', { name: 'Show Home' }).click();
  await preview.getByRole('button', { name: 'Show Photo editor' }).click();
  await expect(exposure).toHaveValue(edited);
  await expect.poll(() => page.evaluate(() => (
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  ))).toBeLessThanOrEqual(1);
});

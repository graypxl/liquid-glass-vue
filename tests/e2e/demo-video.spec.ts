import { expect, test } from '@playwright/test';

test('the demo video provides localized descriptions and files under the site base', async ({ page, baseURL }) => {
  const base = new URL(baseURL!);
  const asset = (file: string) => new RegExp(`^${new URL('video/', base).pathname}${file.replace('.', '\\.')}\\?v=[a-f0-9]+$`);
  for (const locale of [
    { route: './', name: 'Liquid Glass Playground demo video', description: /original Liquid Glass Playground.*original instrumental music/ },
    { route: './zh/', name: 'Liquid Glass Playground 演示视频', description: /原版 Liquid Glass Playground.*原创器乐/ },
    { route: './docs/', name: 'Liquid Glass Playground demo video', description: /original Liquid Glass Playground.*original instrumental music/ },
  ]) {
    await page.goto(locale.route);
    const video = page.locator('#demo video');
    await expect(video).toHaveAccessibleName(locale.name);
    await expect(video).toHaveAccessibleDescription(locale.description);
    await expect(video).toHaveAttribute('poster', asset('demo-poster.jpg'));
    await expect(video.locator('source')).toHaveCount(2);
    await expect(video.locator('source').first()).toHaveAttribute('src', asset('demo.webm'));
    await expect(video.locator('source').first()).toHaveAttribute('type', 'video/webm; codecs="av01.0.12M.08, opus"');
    await expect(video.locator('source').last()).toHaveAttribute('src', asset('demo.mp4'));
  }
});

test('the native demo video waits for play and keeps playing after scrolling', async ({ page }) => {
  await page.goto('./');
  const video = page.locator('#demo video');
  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => video.evaluate((player: HTMLVideoElement) => ({
    autoplay: player.autoplay,
    controls: player.controls,
    loop: player.loop,
    muted: player.muted,
    paused: player.paused,
    playsInline: player.playsInline,
  }))).toEqual({ autoplay: false, controls: true, loop: false, muted: false, paused: true, playsInline: true });

  // Use a trusted media gesture without targeting the browser-specific controls shadow tree.
  await video.evaluate((player: HTMLVideoElement) => {
    player.addEventListener('click', () => { void player.play(); }, { once: true });
  });
  await video.click({ position: { x: 24, y: 24 } });
  await expect.poll(() => video.evaluate((player: HTMLVideoElement) => player.currentTime)).toBeGreaterThan(0);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(video).not.toBeInViewport();
  const time = await video.evaluate((player: HTMLVideoElement) => player.currentTime);
  await expect.poll(() => video.evaluate((player: HTMLVideoElement) => player.currentTime)).toBeGreaterThan(time);
});

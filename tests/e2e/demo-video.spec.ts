import { expect, test } from '@playwright/test';

test('the demo video provides localized descriptions and files under the site base', async ({ page, baseURL }) => {
  const base = new URL(baseURL!);
  for (const locale of [
    { route: './', name: 'Liquid Glass app demo video', description: /music player.*original photo/ },
    { route: './zh/', name: 'Liquid Glass 应用演示视频', description: /音乐播放器.*调整曝光/ },
    { route: './docs/', name: 'Liquid Glass app demo video', description: /music player.*original photo/ },
  ]) {
    await page.goto(locale.route);
    const video = page.locator('#demo video');
    await expect(video).toHaveAccessibleName(locale.name);
    await expect(video).toHaveAccessibleDescription(locale.description);
    await expect(video).toHaveAttribute('poster', new URL('video/demo-poster.jpg', base).pathname);
    await expect(video.locator('source')).toHaveCount(2);
    await expect(video.locator('source').first()).toHaveAttribute('src', new URL('video/demo.webm', base).pathname);
    await expect(video.locator('source').last()).toHaveAttribute('src', new URL('video/demo.mp4', base).pathname);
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

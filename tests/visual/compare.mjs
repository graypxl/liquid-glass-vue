import { chromium } from 'playwright';

const referenceURL = process.env.GLASS_REFERENCE_URL;
if (!referenceURL) throw new Error('Set GLASS_REFERENCE_URL to the reference documentation URL.');
const portURL = process.env.GLASS_PORT_URL || 'http://127.0.0.1:4337/docs/';
const browser = await chromium.launch();

try {
  const pageOptions = {
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    colorScheme: 'light',
  };
  const comparePage = await browser.newPage();
  const pairs = [];

  for (const theme of ['light', 'dark']) {
    const original = await browser.newPage(pageOptions);
    const port = await browser.newPage(pageOptions);
    for (const page of [original, port]) {
      await page.addInitScript(value => localStorage.setItem('lg-theme', value), theme);
    }

    await Promise.all([original.goto(referenceURL), port.goto(portURL)]);
    await Promise.all([original, port].map(async page => {
      await page.locator('#tab-bar .lg-nav[data-ready]').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
    }));

    const sections = await port.locator('section.docs__guide').evaluateAll(sections => sections.map(section => section.id));
    for (const section of sections) {
      const previewSelector = '#' + section + ' .docs__preview';
      const oldExamples = original.locator(previewSelector);
      const newExamples = port.locator(previewSelector);
      const count = await oldExamples.count();
      if (count === 0 || count !== await newExamples.count()) throw new Error('Example count mismatch in ' + section);

      for (let index = 0; index < count; index++) {
        const views = [[original, oldExamples.nth(index)], [port, newExamples.nth(index)]];
        const [first, second] = await Promise.all(views.map(async ([page, example]) => {
          await example.scrollIntoViewIfNeeded();
          await page.evaluate(() => document.documentElement.dataset.lgQuality = 'high');
          await page.waitForFunction(() => !document.documentElement.hasAttribute('data-lg-scrolling'));
          const label = await example.getAttribute('aria-label');
          const capture = await example.screenshot({ animations: 'disabled', scale: 'css' });
          return { label, data: capture.toString('base64') };
        }));
        if (first.label !== second.label) throw new Error('Example label mismatch in ' + section);

        const metrics = await comparePage.evaluate(async ([previous, current]) => {
          const decode = async data => createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob());
          const [a, b] = await Promise.all([decode(previous), decode(current)]);
          const previousSize = [a.width, a.height];
          const currentSize = [b.width, b.height];
          const width = Math.min(a.width, b.width);
          const height = Math.min(a.height, b.height);
          const pixels = image => {
            const canvas = new OffscreenCanvas(width, height);
            const context = canvas.getContext('2d');
            context.drawImage(image, 0, 0);
            return context.getImageData(0, 0, width, height).data;
          };
          const one = pixels(a);
          const two = pixels(b);
          a.close();
          b.close();

          let total = 0;
          let near = 0;
          let pixelCount = 0;
          for (let i = 0; i < one.length; i += 4) {
            const change = Math.max(...[0, 1, 2].map(channel => Math.abs(one[i + channel] - two[i + channel])));
            total += change;
            if (change <= 4) near++;
            pixelCount++;
          }
          return { previousSize, currentSize, meanDelta: total / pixelCount, withinFour: near / pixelCount };
        }, [first.data, second.data]);
        pairs.push({ theme, section, example: second.label, ...metrics });
      }
    }
    await original.close();
    await port.close();
  }

  const dimensionMismatches = pairs.filter(p => p.previousSize.join('x') !== p.currentSize.join('x'));
  const materialDifferences = pairs.filter(p => p.withinFour < 0.9 || p.meanDelta > 4);
  process.stdout.write(JSON.stringify({ count: pairs.length, dimensionMismatches, materialDifferences, pairs }, null, 2) + '\n');
  if (dimensionMismatches.length || materialDifferences.length) process.exitCode = 1;
} finally {
  await browser.close();
}

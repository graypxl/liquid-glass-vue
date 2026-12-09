import { cp, mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const shared = new URL('../../showcase/', import.meta.url);
const local = new URL('../src/', import.meta.url);
const generated = new URL('generated/', local);
const artwork = new URL('static/showcase/', local);
const phoneImages = {
  ava: 'ava.jpg',
  city: 'city.webp',
  mia: 'mia.webp',
  night: 'night.webp',
  popcorn: 'popcorn.webp',
  shape: 'shape.webp',
  sync: 'sync.webp',
  focus: 'widgets/focus.webp',
  calories: 'widgets/calories.webp',
  nextUp: 'widgets/next-up.webp',
  recording: 'widgets/recording.webp',
};

function localImageName(name) {
  return name.replace(/\.webp$/, '.png');
}

function writePng(input, path, size) {
  const image = sharp(input);
  if (size) image.resize(size, size);
  return image.png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(path, artwork)));
}

await Promise.all([
  mkdir(generated, { recursive: true }),
  mkdir(new URL('phone/widgets/', artwork), { recursive: true }),
  mkdir(new URL('icons/', artwork), { recursive: true }),
]);

await Promise.all([
  cp(new URL('phone-fixtures.ts', shared), new URL('phone-data.ts', generated)),
  ...Object.values(phoneImages).map(name => {
    const input = new URL('assets/phone/' + name, shared);
    const output = 'phone/' + localImageName(name);
    return name.endsWith('.jpg')
      ? cp(input, new URL(output, artwork))
      : writePng(fileURLToPath(input), output);
  }),
]);

const coloredNav = ['house-fill', 'bookmark-simple-fill', 'magnifying-glass-bold'];
const icons = [...coloredNav, 'arrow-left-bold', 'check-bold', 'moon-fill', 'sun-fill', 'x-bold', 'x-circle-fill'];
await Promise.all(icons.map(async name => {
  const original = await readFile(new URL('assets/icons/' + name + '.svg', shared), 'utf8');
  const variants = { '': '#000000', '-light': '#ffffff' };
  if (coloredNav.includes(name)) {
    variants['-blue'] = '#0088ff';
  }
  await Promise.all(Object.entries(variants).map(([suffix, color]) => {
    const svg = original.replaceAll('currentColor', color);
    return writePng(Buffer.from(svg), 'icons/' + name + suffix + '.png', 96);
  }));
}));

const rings = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke-width="7" stroke-linecap="round">
  <g transform="rotate(-90 50 50)" stroke="#000" stroke-opacity=".06">
    <circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="18"/>
  </g>
  <g transform="rotate(-90 50 50)">
    <circle cx="50" cy="50" r="38" stroke="#ff5a1f" stroke-dasharray="195.78 238.76"/>
    <circle cx="50" cy="50" r="28" stroke="#1d1d1f" stroke-dasharray="112.59 175.93"/>
    <circle cx="50" cy="50" r="18" stroke="#ff5a1f" stroke-dasharray="101.79 113.10"/>
  </g>
</svg>
`;
await writePng(Buffer.from(rings), 'rings.png', 384);

// Drop assets left in this generated directory by earlier versions of the sync script.
const previousAssets = await readdir(artwork, { recursive: true, withFileTypes: true });
await Promise.all(previousAssets
  .filter(file => file.isFile() && /\.(svg|webp)$/.test(file.name))
  .map(file => unlink(file.parentPath + '/' + file.name)));

const fixturePaths = Object.entries(phoneImages)
  .map(([key, name]) => `  ${key}: phone + '${localImageName(name)}',`)
  .join('\n');
await writeFile(new URL('phone-fixtures.ts', generated), `import { createPhoneFixtures } from './phone-data';
export type { Palette, Thumb } from './phone-data';
const phone = '/static/showcase/phone/';
export const {
  profileThumb, albumCover, widgets, rings, homeRows,
  archived, searchIndex, recent, browse, palettes,
} = createPhoneFixtures({
${fixturePaths}
});
`);

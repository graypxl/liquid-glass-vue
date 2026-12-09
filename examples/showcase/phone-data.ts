import { createPhoneFixtures } from './phone-fixtures';
import { h, type StyleValue } from 'vue';
import arrowLeft from './assets/icons/arrow-left-bold.svg';
import bookmark from './assets/icons/bookmark-simple-fill.svg';
import check from './assets/icons/check-bold.svg';
import home from './assets/icons/house-fill.svg';
import search from './assets/icons/magnifying-glass-bold.svg';
import moon from './assets/icons/moon-fill.svg';
import sun from './assets/icons/sun-fill.svg';
import close from './assets/icons/x-bold.svg';
import ava from './assets/phone/ava.jpg';
import city from './assets/phone/city.webp';
import mia from './assets/phone/mia.webp';
import night from './assets/phone/night.webp';
import popcorn from './assets/phone/popcorn.webp';
import shape from './assets/phone/shape.webp';
import sync from './assets/phone/sync.webp';
import focus from './assets/phone/widgets/focus.webp';
import calories from './assets/phone/widgets/calories.webp';
import nextUp from './assets/phone/widgets/next-up.webp';
import recording from './assets/phone/widgets/recording.webp';

const icons = { arrowLeft, bookmark, check, home, search, moon, sun, close };

export function iconStyle(name: keyof typeof icons, size = 24): StyleValue {
  const mask = `url("${icons[name]}")`;
  return { '--lg-symbol-size': `${size}px`, WebkitMaskImage: mask, maskImage: mask };
}

export function icon(name: keyof typeof icons, size = 24) {
  return h('span', { class: 'lg-symbol', 'aria-hidden': 'true', style: iconStyle(name, size) });
}

export type { Palette, Thumb } from './phone-fixtures';

export const {
  profileThumb, albumCover, widgets, rings, homeRows,
  archived, searchIndex, recent, browse, palettes,
} = createPhoneFixtures({
  ava, city, mia, night, popcorn, shape, sync, focus, calories, nextUp, recording,
});

import { h } from 'vue';

const outlines = {
  shuffle: 'M3.5 7h3.2c2.2 0 3.6 1.1 4.8 3l1.9 3.1c1.2 1.9 2.6 2.9 4.8 2.9h2.3M3.5 17h3.2c1.7 0 2.9-.7 3.9-1.9M14.2 8.9c1-1.2 2.2-1.9 3.9-1.9h2.4M18 4.5L20.5 7 18 9.5M18 14.5l2.5 2.5-2.5 2.5',
  repeat: 'M4.5 11V9.5a3 3 0 0 1 3-3h12M17 4l2.5 2.5L17 9M19.5 13v1.5a3 3 0 0 1-3 3h-12M7 20l-2.5-2.5L7 15',
  repeatOne: 'M4.5 11V9.5a3 3 0 0 1 3-3h12M17 4l2.5 2.5L17 9M19.5 13v1.5a3 3 0 0 1-3 3h-12M7 20l-2.5-2.5L7 15M11.4 10.6l1.3-.9v4.6',
  favorite: 'M12 20.4 4.8 13.2a4.6 4.6 0 0 1 6.5-6.5l.7.7.7-.7a4.6 4.6 0 0 1 6.5 6.5L12 20.4Z',
  queue: 'M3.5 6h17M3.5 12h17M3.5 18h17',
  quiet: 'M4 10h3l5-4v12l-5-4H4z',
  loud: 'M3 10h3l5-4v12l-5-4H3zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
} as const;

const solid = {
  play: 'M8 5.7a1 1 0 0 1 1.5-.87l10.3 6.3a1 1 0 0 1 0 1.74l-10.3 6.3a1 1 0 0 1-1.5-.87V5.7Z',
  pause: 'M7 5h3v14H7a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm7 0h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-3V5Z',
  previous: 'M5 5h2a1 1 0 0 1 1 1v5.1l10.5-5.8A1 1 0 0 1 20 6.2v11.6a1 1 0 0 1-1.5.9L8 12.9V18a1 1 0 0 1-1 1H5V5Z',
  next: 'M4 6.2a1 1 0 0 1 1.5-.9L16 11.1V6a1 1 0 0 1 1-1h2v14h-2a1 1 0 0 1-1-1v-5.1L5.5 18.7a1 1 0 0 1-1.5-.9V6.2Z',
  favoriteFull: outlines.favorite,
} as const;

export function musicIcon(name: keyof typeof outlines | keyof typeof solid, size = 20) {
  const filled = Object.prototype.hasOwnProperty.call(solid, name);
  const path = filled ? solid[name as keyof typeof solid] : outlines[name as keyof typeof outlines];
  return h('svg', {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: filled ? 'currentColor' : 'none',
    stroke: filled ? 'none' : 'currentColor',
    'stroke-width': 1.8,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  }, h('path', { d: path }));
}

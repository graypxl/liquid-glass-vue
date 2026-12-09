import { h } from 'vue';

export function icon(name: string, size = 24) {
  const mask = `url("${import.meta.env.BASE_URL}icons/${name}.svg")`;
  return h('span', {
    class: 'lg-symbol',
    'aria-hidden': 'true',
    style: { '--lg-symbol-size': size + 'px', maskImage: mask, WebkitMaskImage: mask },
  });
}

const brands = {
  github: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z',
  npm: 'M0 0v16h16V0H0zm13 13h-2.5V5.5H8V13H3V3h10v10z',
  docs: 'M1 2.6C2.6 1.9 4.9 1.8 7.25 3v10.6C5 12.5 2.8 12.6 1 13.3V2.6zm14 0c-1.6-.7-3.9-.8-6.25.4v10.6c2.25-1.1 4.45-1 6.25-.3V2.6z',
};

export function brand(name: keyof typeof brands, size: number) {
  return h('span', { 'aria-hidden': 'true', style: { display: 'inline-flex', width: size + 'px', height: size + 'px' } },
    h('svg', { viewBox: '0 0 16 16', width: size, height: size, fill: 'currentColor' }, h('path', { d: brands[name] })),
  );
}

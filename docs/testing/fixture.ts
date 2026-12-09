import { createApp, defineComponent, h, ref } from 'vue';
import { GlassButton, GlassNav, GlassSheet } from '../../src';
import { attachRefraction, whenBaked } from '../../uni_modules/atom-glass-nav/engine/refraction';

declare global {
  interface Window {
    setTestSheet: (layer: 'fit' | 'stacked', open: boolean) => void;
    fillFilterCache: () => Promise<{ original: number; before: number; after: number; activeRetained: boolean }>;
  }
}

const artwork = () => h('svg', {
  class: 'fixture-icon', viewBox: '0 0 16 16', width: 22, height: 22, 'aria-hidden': 'true',
}, h('circle', { cx: 8, cy: 8, r: 6, fill: 'currentColor' }));

createApp(defineComponent(() => {
  const requested = ref(0);
  const fit = ref(false);
  const stacked = ref(false);
  window.setTestSheet = (layer, open) => {
    (layer === 'fit' ? fit : stacked).value = open;
  };
  return () => h('main', { style: { padding: '90px 80px' } }, [
    h(GlassNav, {
      activeIndex: 0,
      'aria-label': 'Controlled navigation',
      items: [{ label: 'Home', icon: artwork() }, { label: 'Saved', icon: artwork() }, { label: 'Search', icon: artwork() }],
      onChange(next: number) { requested.value = next; },
    }),
    h('output', { id: 'requested' }, String(requested.value)),
    h(GlassButton, { id: 'open-fit-sheet', onClick: () => fit.value = true }, { default: () => 'Open viewport sheet' }),
    h(GlassButton, { id: 'open-stacked-sheet', onClick: () => stacked.value = true }, { default: () => 'Open stacked sheet' }),
    h(GlassSheet, { open: fit.value, onClose: () => fit.value = false, 'aria-label': 'Viewport sheet' }, {
      default: () => h(GlassButton, { onClick: () => fit.value = false }, { default: () => 'Close viewport sheet' }),
    }),
    h(GlassSheet, { open: stacked.value, onClose: () => stacked.value = false, 'aria-label': 'Stacked sheet' }, {
      default: () => h(GlassButton, { onClick: () => stacked.value = false }, { default: () => 'Close stacked sheet' }),
    }),
  ]);
})).mount('#app');

window.fillFilterCache = async () => {
  const allFilters = () => document.querySelectorAll('svg[data-liquid-glass-defs] filter').length;
  await whenBaked(5_000);
  const original = allFilters();
  const stop: (() => void)[] = [];
  const deck = document.createElement('div');
  deck.style.position = 'absolute';
  deck.style.inset = '0';
  deck.style.opacity = '0';
  document.body.append(deck);
  try {
    for (let i = 0; i < 60; i++) {
      const surface = document.createElement('div');
      Object.assign(surface.style, { position: 'absolute', width: 26 + i + 'px', height: '16px', borderRadius: '8px' });
      deck.append(surface);
      stop.push(attachRefraction(surface, { kind: 'surface' }));
    }
    await whenBaked(14_000);
    const before = allFilters();
    const mirror = document.querySelector<HTMLElement>('.lg-track__lens .lg-mirror__viewport');
    const filterId = mirror?.style.filter.match(/#([^"')]+)/)?.[1];
    stop.forEach(destroy => destroy());
    stop.length = 0;
    await Promise.resolve();
    return { original, before, after: allFilters(), activeRetained: !!filterId && !!document.getElementById(filterId) };
  } finally {
    stop.forEach(destroy => destroy());
    deck.remove();
  }
};

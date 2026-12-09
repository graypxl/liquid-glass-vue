import { createApp } from 'vue';
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassMenu,
  GlassNav,
  GlassSegmented,
  GlassSheet,
  GlassSlider,
  GlassSwitch,
} from '../../packages/vue/src';
import Gallery from '../../examples/uni-app/src/pages/components/index.vue';
import rose from '../../examples/component-gallery/art/rose.jpg?url';
import violet from '../../examples/component-gallery/art/violet.jpg?url';
import mint from '../../examples/component-gallery/art/mint.jpg?url';
import amber from '../../examples/component-gallery/art/amber.jpg?url';
import moon from '../../examples/component-gallery/art/theme-moon.png?url';
import sun from '../../examples/component-gallery/art/theme-sun.png?url';

const app = createApp(Gallery, { target: 'web', wallpapers: { rose, violet, mint, amber }, glyphs: { moon, sun } });
const components = {
  'glass-button': GlassButton,
  'glass-card': GlassCard,
  'glass-input': GlassInput,
  'glass-menu': GlassMenu,
  'glass-nav': GlassNav,
  'glass-segmented': GlassSegmented,
  'glass-sheet': GlassSheet,
  'glass-slider': GlassSlider,
  'glass-switch': GlassSwitch,
};

for (const [name, component] of Object.entries(components)) app.component(name, component);
app.component('page-meta', () => null);
app.mount('#app');

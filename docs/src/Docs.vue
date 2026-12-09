<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import DemoVideo from './DemoVideo.vue';
import InlineCode from './InlineCode.vue';
import CodeBlock from './CodeBlock.vue';
import DocsNav from './DocsNav.vue';
import DocsPreview from './DocsPreview.vue';
import { guides, quickStart } from './guide';
import { installCommand, sourceUrl, uniInstallCommand, uniModulePath } from './install-command';
import { FAQS, PERFORMANCE } from './upstream/docs';

type Theme = 'light' | 'dark';
const theme = ref<Theme>(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
const base = import.meta.env.BASE_URL;

function setTheme(next: Theme) {
  theme.value = next;
  const root = document.documentElement;
  root.dataset.theme = next;
  root.style.colorScheme = next;
  document.getElementById('theme-color')?.setAttribute('content', next === 'dark' ? '#000000' : '#ffffff');
  try { localStorage.setItem('lg-theme', next); } catch { /* Private mode. */ }
}

onMounted(async () => {
  const id = location.hash.slice(1);
  if (!id) return;
  await nextTick();
  document.getElementById(id)?.scrollIntoView();
});
</script>

<template>
  <main class="docs">
    <DocsNav :theme="theme" @update:theme="setTheme" />
    <header>
      <h1>Liquid Glass for Vue 3</h1>
      <p>Apple-inspired glass for the web, with refraction and spring-based touch interactions. Open source under the MIT license.</p>
    </header>
    <nav class="docs__contents" aria-label="On this page">
      <a href="#demo">Demo</a>
      <a href="#quick-start">Quick start</a>
      <a href="#api">Components</a>
      <a href="#styling">Styling</a>
      <a href="#performance">Performance</a>
      <a href="#browser-support">Browser support</a>
      <a href="#questions">Questions</a>
    </nav>
    <section id="demo">
      <h2>Demo Video</h2>
      <DemoVideo />
      <p>Try the controls in the <a :href="base + 'playground/'">Vue 3 playground</a> or explore all the <a :href="base + '#components'">interactive examples</a>.</p>
    </section>
    <section id="quick-start">
      <h2>Add liquid glass to your app</h2>
      <CodeBlock :code="installCommand" label="install command" />
      <p>For Vue 3.5.2 or later, install the npm package and import <code>@graypxl/liquid-glass-vue/styles.css</code> once at your app entry.</p>
      <CodeBlock :code="quickStart" label="quick start code" />
      <p>For uni-app with Vue 3, run <code>{{ uniInstallCommand }}</code> in the <a :href="sourceUrl">source repository</a>.
        Copy <code>{{ uniModulePath }}</code> into your app's <code>uni_modules</code> directory and use the <code>glass-*</code> tags with easycom.
        Build your uni-app project for Web (H5), WeChat Mini Program, or Alipay Mini Program using the same plugin. The Web target loads the browser renderer and styles automatically.</p>
    </section>
    <section id="api">
      <h2>Liquid glass components</h2>
      <p>Every example uses Vue 3. Import the stylesheet once at your app entry. Icon examples use the optional <code>@phosphor-icons/vue</code> package. You can also pass your own SVG components.</p>
      <nav class="docs__components" aria-label="Components">
        <a v-for="guide in guides" :key="guide.id" :href="'#' + guide.id">{{ guide.title }}</a>
      </nav>
    </section>
    <section v-for="guide in guides" :id="guide.id" :key="guide.id" class="docs__guide">
      <h2>{{ guide.title }} <code>{{ guide.name }}</code></h2>
      <p>{{ guide.summary }}</p>
      <div v-for="example in guide.examples" :key="example.title" class="docs__example" :data-example="example.title">
        <h3>{{ example.title }}</h3>
        <DocsPreview :guide="guide.id" :example="example.title" :theme="theme" />
        <CodeBlock class="docs__code" :code="example.code" :label="example.title + ' code'" />
      </div>
      <h3>Props</h3>
      <div class="docs__table">
        <table>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>
            <tr v-for="prop in guide.props" :key="prop.name">
              <th scope="row"><code>{{ prop.name }}</code></th>
              <td><code v-if="prop.type">{{ prop.type }}</code></td>
              <td><code v-if="prop.default">{{ prop.default }}</code></td>
              <td><InlineCode :text="prop.description" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="guide.passthrough">Also accepts <InlineCode :text="guide.passthrough" />.</p>
      <p v-for="note in guide.notes" :key="note"><InlineCode :text="note" /></p>
    </section>
    <section id="styling">
      <h2>Theming and interaction</h2>
      <p>Set <code>data-theme="light"</code> or <code>data-theme="dark"</code> on an ancestor, or follow the system theme. Place glass over gradients, images or scrolling content so its transparency and refraction are visible.</p>
      <p>Sliders drag continuously with <code>step="any"</code> by default. Pass a numeric step, such as <code>:step="5"</code>, to snap to fixed increments. The <code>@change</code> event receives the numeric value.</p>
      <p>Give fields and icon-only controls accessible labels. Tab bars and segmented controls support arrow keys, Home and End. Check text contrast over your own backgrounds.</p>
    </section>
    <section id="performance">
      <h2>Lightweight by design</h2>
      <p>The component library runs with Vue 3. Refraction maps are shared across controls of the same size and shape.</p>
      <ul><li v-for="point in PERFORMANCE.points" :key="point">{{ point }}</li></ul>
      <h3>Keeping it fast</h3>
      <ul><li v-for="tip in PERFORMANCE.tips" :key="tip">{{ tip }}</li></ul>
    </section>
    <section id="browser-support">
      <h2>Browser support</h2>
      <p>Chromium applies SVG displacement to the live backdrop for bars, buttons and cards, and refracts a tinted live copy inside tab and segmented lenses. In Safari and Firefox the lenses (switch, slider, tab bar and segmented control) refract a live copy of the content beneath them, bending and stretching it at the rim; bars, buttons and cards use translucent glass and highlights. Effects vary by browser. The playground’s draggable lens uses WebGL.</p>
      <p>This project recreates an Apple-inspired visual style for websites. It is independent of Apple Inc.</p>
    </section>
    <section id="questions">
      <h2>Common questions</h2>
      <details v-for="faq in FAQS" :key="faq.question">
        <summary>{{ faq.question }}</summary>
        <p>{{ faq.answer }}</p>
      </details>
    </section>
    <footer>
      <p><a :href="base + '#refraction'">Try the interactive demo</a> · <a :href="base + 'docs.md'">Markdown guide</a> · <a :href="base + 'llms.txt'">llms.txt</a></p>
      <p>MIT License · Liquid Glass for Vue 3</p>
    </footer>
  </main>
</template>

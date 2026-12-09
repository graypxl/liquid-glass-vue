import { installCommand, uniInstallCommand, uniModulePath } from '../install-command';

/** Measured on the full demo page (99 glass elements) in Chromium. */
export const PERFORMANCE = {
  points: [
    'Vue 3 is the only peer dependency.',
    'Refraction maps are computed once per glass size, cached and shared, then drawn by the browser. Nothing is recalculated while you scroll.',
    'Springs run on one shared animation frame loop and stop when they settle.',
    'Lens copies only copy and lay out content while a control is pressed, and stop entirely off screen.',
    'Refraction pauses while the page scrolls and for glass off screen; blur and the rim carry the look in motion.',
    'On slower devices resting surfaces keep blur and rim only, and lenses still bend while held. setGlassQuality() pins high or low.',
  ],
  tips: [
    'The GPU cost is in what moves under the glass. Keep large refracting panels over static or slow content.',
    'Use a few large glass surfaces rather than many small overlapping ones.',
    'Lower intensity, or use GlassCard variant="clear", on low-end devices.',
    "Quality is picked automatically from the device and the first scrolls. Call setGlassQuality('high') or setGlassQuality('low') to fix it.",
  ],
};

export const FAQS = [
  { question: 'Is liquid glass lightweight enough for a website?', answer: 'The component library has Vue 3 as its only peer dependency. Refraction maps are computed once per size and cached, springs stop when they settle, and lens copies only do work while a control is pressed. The GPU does the drawing, so keep large refracting panels over content that is not constantly animating.' },
  { question: 'What is Liquid Glass for the Web?', answer: 'Liquid Glass is an MIT-licensed Vue 3 component library for Apple-inspired glass surfaces, with browser refraction and spring-based touch interactions.' },
  { question: 'How do I add liquid glass to a Vue 3 or uni-app Vue 3 app?', answer: `For Vue 3, run ${installCommand} and import @graypxl/liquid-glass-vue/styles.css once. For uni-app Vue 3, run ${uniInstallCommand} in the source repository, copy ${uniModulePath} into your project’s uni_modules and use the easycom tags. Use the same plugin to build your uni-app project for Web (H5), WeChat Mini Program, or Alipay Mini Program.` },
  { question: 'Does liquid glass work in Safari, Firefox and Chrome?', answer: 'Yes. Chromium applies SVG displacement to the live backdrop. In Safari and Firefox the lenses (switch, slider, tab bar, segmented control) refract a live copy of the content beneath them, bending and stretching it at the rim; bars, buttons and cards there use translucent glass and highlights. The demo also includes a WebGL refraction example. Place glass over gradients, images or content to make the effect visible.' },
  { question: 'Is the liquid glass library free to use?', answer: 'Yes. The component library is MIT licensed and can be used in personal and commercial projects under that license. See the repository license and third-party notices for details.' },
];

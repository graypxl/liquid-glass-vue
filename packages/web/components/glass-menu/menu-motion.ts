import { clamp, createSpring, springFrom } from '../../engine/spring';

const OPEN = springFrom(0.36, 0.74);
const CLOSE = springFrom(0.42, 0.66);
const FADE = springFrom(0.24, 1);
const FADE_OUT = springFrom(0.2, 1);

interface MenuMotionOptions {
  getWidth: () => number;
  isEndAligned: () => boolean;
  onClosed: () => void;
}

export function attachMenuMotion(
  trigger: HTMLElement,
  surface: HTMLDivElement,
  panel: HTMLDivElement,
  content: HTMLDivElement,
  options: MenuMotionOptions,
) {
  let triggerWidth = trigger.offsetWidth;
  let triggerHeight = trigger.offsetHeight;
  let width = 0;
  let height = 0;
  let scaleNow = 1;
  let closing = false;
  const box = { cw: triggerWidth, ch: triggerHeight, r: triggerHeight / 2 };

  function clipContent() {
    const right = Math.max(0, width - box.cw / scaleNow);
    const bottom = Math.max(0, height - box.ch / scaleNow);
    const end = options.isEndAligned();
    content.style.clipPath = box.cw >= width - 0.5 && box.ch >= height - 0.5 && scaleNow === 1
      ? ''
      : `inset(0 ${end ? 0 : right}px ${bottom}px ${end ? right : 0}px round ${box.r / scaleNow}px)`;
  }

  function shape(progress: number) {
    const cw = Math.max(1, triggerWidth + (width - triggerWidth) * progress);
    const ch = Math.max(1, triggerHeight + (height - triggerHeight) * progress);
    const sx = cw / width;
    const sy = ch / height;
    panel.style.transform = `scale(${sx}, ${sy})`;
    // Use the terminal box and transform it, so WebKit never needs to resize
    // the backdrop-filtered surface during the corner morph.
    const land = clamp((progress - 0.5) / 0.5, 0, 1);
    const radius = (Math.min(cw, ch) / 2) * (1 - land) + 24 * land;
    panel.style.borderRadius = `${radius / sx}px / ${radius / sy}px`;
    box.cw = cw;
    box.ch = ch;
    box.r = radius;
    clipContent();

    const crossFade = clamp(progress / (closing ? 0.7 : 0.35), 0, 1);
    panel.style.opacity = String(closing ? Math.min(1, crossFade * 1.4) : crossFade);
    trigger.style.opacity = String(1 - crossFade);
    trigger.style.scale = closing && progress < -0.0005
      ? `${1 - progress * 0.6} ${1 + progress * 1.2}`
      : '';
  }

  const morph = createSpring(0, OPEN, (progress, velocity) => {
    shape(progress);
    if (closing && progress === 0 && velocity === 0) options.onClosed();
  });
  const fade = createSpring(0, FADE, (progress) => {
    const opacity = clamp(progress, 0, 1);
    const blur = 9 * (1 - opacity) ** 2.5;
    content.style.opacity = String(opacity);
    scaleNow = opacity < 0.999 ? 0.82 + 0.18 * opacity : 1;
    content.style.scale = scaleNow === 1 ? '' : String(scaleNow);
    clipContent();
    content.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
  });

  function refresh() {
    triggerWidth = Math.max(1, trigger.offsetWidth);
    triggerHeight = Math.max(1, trigger.offsetHeight);
    width = Math.max(triggerWidth, Math.min(options.getWidth(), window.innerWidth - 24));
    content.style.width = `${width}px`;
    height = Math.max(triggerHeight, content.offsetHeight);
    surface.style.width = `${width}px`;
    surface.style.height = `${height}px`;
    shape(morph.value);
  }

  refresh();
  fade.set(0, true);
  const observer = new ResizeObserver(refresh);
  observer.observe(trigger);
  observer.observe(content);
  window.addEventListener('resize', refresh);

  return {
    refresh,
    setOpen(open: boolean) {
      closing = !open;
      surface.style.pointerEvents = closing ? 'none' : '';
      fade.tune(open ? FADE : FADE_OUT);
      morph.tune(open ? OPEN : CLOSE);
      fade.set(open ? 1 : 0);
      morph.set(open ? 1 : 0);
    },
    destroy() {
      morph.stop();
      fade.stop();
      observer.disconnect();
      window.removeEventListener('resize', refresh);
      trigger.style.opacity = '';
      trigger.style.scale = '';
    },
  };
}

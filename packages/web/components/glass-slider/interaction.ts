import { SPRINGS, clamp, createSpring, rubberband } from '../../engine/spring';
import { haptic } from '../../engine/haptics';
import { guardSelection } from '../../engine/selection';
import type { InputHTMLAttributes } from 'vue';

/** Relative drag distance past the range, shared by the active surface. */
export interface SliderDragDistance {
  value: number;
}

interface SliderRange {
  min: number;
  max: number;
  step: InputHTMLAttributes['step'];
  showThumb: boolean;
}

/** The native range keeps keyboard and form behavior. The surface owns drag. */
export function attachSliderDrag(
  root: HTMLElement,
  input: HTMLInputElement,
  { min, max, step, showThumb }: SliderRange,
  past: SliderDragDistance,
) {
  let drag: { id: number; x: number; from: number; travel: number } | null = null;
  const update = (clientX: number) => {
    if (!drag || max <= min) return;
    const raw = drag.from + (clientX - drag.x) / drag.travel;
    const fraction = clamp(raw, 0, 1);
    past.value = (raw - fraction) * drag.travel;
    let next = min + fraction * (max - min);
    const increment = Number(step);
    if (step !== 'any' && Number.isFinite(increment) && increment > 0) {
      next = clamp(min + Math.round((next - min) / increment) * increment, min, max);
      next = Number(next.toFixed(10));
    }
    root.style.setProperty('--lg-progress', String((next - min) / (max - min)));
    if (next === input.valueAsNumber) return;
    input.value = String(next);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const down = (event: PointerEvent) => {
    if (input.disabled || !event.isPrimary || event.button !== 0 || drag) return;
    event.preventDefault();
    delete root.dataset.keyboard;
    // Focusing the hidden native range during a touch can immediately
    // blur it on iOS. Pointer capture, not input focus, owns the gesture.
    if (event.pointerType !== 'touch') input.focus({ preventScroll: true });
    const box = root.getBoundingClientRect();
    const inset = showThumb ? 19 * box.width / Math.max(1, root.offsetWidth) : 0;
    const from = max > min ? clamp((input.valueAsNumber - min) / (max - min), 0, 1) : 0;
    drag = { id: event.pointerId, x: event.clientX, from, travel: Math.max(1, box.width - inset * 2) };
    past.value = 0;
    root.dataset.dragging = '';
    try {
      root.setPointerCapture(event.pointerId);
    } catch {
      // Window listeners also cover environments without active pointer capture.
    }
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== drag?.id) return;
    event.preventDefault();
    update(event.clientX);
  };
  const release = () => {
    if (!drag) return;
    const id = drag.id;
    drag = null;
    past.value = 0;
    delete root.dataset.dragging;
    if (root.hasPointerCapture(id)) root.releasePointerCapture(id);
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId !== drag?.id) return;
    update(event.clientX);
    release();
  };
  // Hit-test the custom surface, not WebKit's native range control.
  // On iOS the native thumb can cancel pointer events as it takes over
  // the drag, dropping the glass lift while values continue changing.
  const unguard = guardSelection(root);
  root.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', release);
  root.addEventListener('lostpointercapture', release);
  window.addEventListener('blur', release);
  return () => {
    release();
    unguard();
    root.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', release);
    root.removeEventListener('lostpointercapture', release);
    window.removeEventListener('blur', release);
  };
}

/** The resting thumb lifts into a spring-driven lens while the range is held. */
export function attachSliderThumb(
  root: HTMLElement,
  input: HTMLInputElement,
  thumb: HTMLElement,
  face: HTMLElement,
  past: SliderDragDistance,
) {
  const v = { lift: 0, stretch: 0, over: 0 };
  const paint = () => {
    const s = 0.655 + 0.345 * v.lift;
    // Pulled past an end, the lens slides a little further and stretches
    // toward the finger, then springs back on release.
    const pull = (Math.abs(v.over) / 58) * 0.6;
    thumb.style.scale = `${s * (1 + v.stretch + pull)} ${s * (1 - v.stretch * 0.5 - pull * 0.4)}`;
    face.style.opacity = String(1 - clamp(v.lift, 0, 1) * 0.92);
    root.style.setProperty('--lg-lift', String(clamp(v.lift, 0, 1)));
    root.style.setProperty('--lg-over', `${v.over.toFixed(2)}px`);
    if (v.lift < 0.01 && lift.target === 0) delete root.dataset.lifted;
  };
  const lift = createSpring(0, SPRINGS.lift, (x) => {
    v.lift = x;
    paint();
  });
  const stretch = createSpring(0, SPRINGS.release, (x) => {
    v.stretch = x;
    paint();
  });
  const over = createSpring(0, SPRINGS.release, (x) => {
    v.over = x;
    paint();
  });
  paint();
  let lastX = 0;
  let lastT = 0;
  let pointer: number | null = null;
  const down = (event: PointerEvent) => {
    if (input.disabled || !event.isPrimary || event.button !== 0) return;
    lastX = event.clientX;
    lastT = event.timeStamp;
    pointer = event.pointerId;
    root.dataset.lifted = '';
    lift.tune(SPRINGS.lift);
    lift.set(1);
    haptic();
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== pointer || lift.target !== 1) return;
    const dt = Math.max(1, event.timeStamp - lastT);
    const speed = Math.abs(event.clientX - lastX) / dt;
    lastX = event.clientX;
    lastT = event.timeStamp;
    stretch.tune(SPRINGS.drag);
    stretch.set(clamp(speed * 0.015, 0, 0.035));
    over.tune(SPRINGS.drag);
    over.set(rubberband(past.value, 12, 0.5));
  };
  const reset = () => {
    pointer = null;
    if (lift.target === 0) return;
    lift.tune(SPRINGS.settle);
    lift.set(0);
    stretch.tune(SPRINGS.release);
    stretch.set(0);
    over.tune(SPRINGS.release);
    over.set(0);
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId === pointer) reset();
  };
  root.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  root.addEventListener('lostpointercapture', up);
  window.addEventListener('blur', reset);
  return () => {
    lift.stop();
    stretch.stop();
    over.stop();
    root.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    root.removeEventListener('lostpointercapture', up);
    window.removeEventListener('blur', reset);
    delete root.dataset.lifted;
    thumb.style.removeProperty('scale');
    face.style.removeProperty('opacity');
    root.style.removeProperty('--lg-lift');
    root.style.removeProperty('--lg-over');
  };
}

/** The Control Center block grows and gives slightly when dragged past an end. */
export function attachSliderBlock(
  root: HTMLElement,
  input: HTMLInputElement,
  block: HTMLElement,
  past: SliderDragDistance,
) {
  const v = { swell: 0, over: 0 };
  const paint = () => {
    const w = block.offsetWidth || 1;
    const grow = 1 + (10 / Math.max(w, 1)) * v.swell;
    const stretchX = 1 + Math.abs(v.over) / w;
    block.style.scale = `${grow * stretchX} ${grow * (1 - Math.abs(v.over) / w / 2)}`;
    block.style.translate = `${v.over / 2}px 0`;
  };
  const swell = createSpring(0, SPRINGS.press, (x) => {
    v.swell = x;
    paint();
  });
  const over = createSpring(0, SPRINGS.release, (x) => {
    v.over = x;
    paint();
  });
  let active: { id: number } | null = null;
  const down = (event: PointerEvent) => {
    if (input.disabled || !event.isPrimary || event.button !== 0) return;
    active = { id: event.pointerId };
    swell.tune(SPRINGS.press);
    swell.set(1);
    haptic();
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== active?.id) return;
    over.tune(SPRINGS.drag);
    // A short, firm overscroll: the block only gives a few px past its end.
    over.set(rubberband(past.value, 26, 0.6));
  };
  const reset = () => {
    if (!active) return;
    active = null;
    swell.tune(SPRINGS.release);
    swell.set(0);
    over.tune(SPRINGS.release);
    over.set(0);
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId === active?.id) reset();
  };
  root.addEventListener('pointerdown', down);
  root.addEventListener('lostpointercapture', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  return () => {
    swell.stop();
    over.stop();
    root.removeEventListener('pointerdown', down);
    root.removeEventListener('lostpointercapture', reset);
    window.removeEventListener('blur', reset);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    block.style.removeProperty('scale');
    block.style.removeProperty('translate');
  };
}

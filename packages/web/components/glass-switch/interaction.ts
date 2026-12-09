import { SPRINGS, clamp, createJelly, createSpring, rubberband, springFrom } from '../../engine/spring';
import { haptic } from '../../engine/haptics';
import { guardSelection } from '../../engine/selection';

/** The knob drops back with a short, gentle settle. */
const SETTLE = springFrom(0.36, 0.68);
/** The track color blends in and out while the switch changes state. */
const TINT = springFrom(0.5, 1);

/** Thumb lens box at full lift; at rest it is scaled down to a 38×24 pill. */
const REST = 0.655;
const TRAVEL = 22;

interface SwitchState {
  checked(): boolean;
  disabled(): boolean;
  change(value: boolean): void;
}

export function attachSwitch(
  el: HTMLButtonElement,
  thumb: HTMLElement,
  fill: HTMLElement,
  state: SwitchState,
) {
  // `glass` is how far the knob reads as a lens. It follows the lift up,
  // but on the way down it only falls: the lift spring bounces past rest
  // to wobble the knob's size, and letting the lens look ride that bounce
  // flashed it back on before it snapped off.
  const initial = state.checked();
  const v = { x: initial ? 1 : 0, lift: 0, glass: 0, stretch: 0 };

  const paint = () => {
    const s = REST + (1 - REST) * v.lift;
    const sx = s * (1 + v.stretch);
    const sy = s * (1 - v.stretch * 0.5);
    thumb.style.transform = `translate(${v.x * TRAVEL}px, -50%) scale(${sx}, ${sy})`;
    const l = clamp(v.glass, 0, 1);
    // Open a gap in the real track under the lifted lens; the lens shows
    // the track shrunk inside it, so drawing it here too would double it.
    el.style.setProperty('--lg-knob-x', `${(21 + v.x * TRAVEL).toFixed(2)}px`);
    el.style.setProperty('--lg-hole', `${(l > 0.01 ? 23 * sx : 0).toFixed(2)}px`);
    el.style.setProperty('--lg-lift', String(l));
    el.toggleAttribute('data-lifted', l > 0.01);
  };
  // The knob stretches with its speed and jiggles round when it stops.
  const jelly = createJelly((value) => {
    v.stretch = value;
    paint();
  }, 0.14, 5);
  const position = createSpring(v.x, SPRINGS.snap, (value, velocity) => {
    v.x = value;
    jelly.feed(velocity);
    paint();
  });
  const lift = createSpring(0, SPRINGS.lift, (value) => {
    v.lift = value;
    v.glass = lift.target ? value : Math.min(v.glass, value);
    paint();
  });
  const color = createSpring(initial ? 1 : 0, TINT, (value) => {
    fill.style.opacity = String(clamp(value, 0, 1));
  });
  fill.style.opacity = initial ? '1' : '0';
  paint();

  const sync = (value: boolean) => {
    position.tune(SPRINGS.snap);
    position.set(value ? 1 : 0);
    color.set(value ? 1 : 0);
  };

  // The knob has to travel most of the way before the switch flips, so a
  // drag that wanders past the middle doesn't toggle it by accident.
  const flips = (from: number, raw: number) => (from ? raw > 0.3 : raw > 0.7);

  let gesture: { id: number; x: number; from: number; moved: boolean; at: number } | null = null;
  let dropTimer = 0;
  let ignoreClick = false;

  const drop = (delay: number) => {
    clearTimeout(dropTimer);
    dropTimer = window.setTimeout(() => {
      lift.tune(SETTLE);
      lift.set(0);
    }, delay);
  };

  const down = (event: PointerEvent) => {
    el.removeAttribute('data-keyboard');
    if (!event.isPrimary || event.button !== 0 || state.disabled() || gesture) return;
    clearTimeout(dropTimer);
    gesture = { id: event.pointerId, x: event.clientX, from: state.checked() ? 1 : 0, moved: false, at: performance.now() };
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      /* noop */
    }
    lift.tune(SPRINGS.lift);
    lift.set(1);
    haptic();
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== gesture?.id) return;
    const dx = event.clientX - gesture.x;
    if (!gesture.moved && Math.abs(dx) < 3) return;
    gesture.moved = true;
    const raw = gesture.from + dx / TRAVEL;
    const over = raw < 0 ? rubberband(raw * TRAVEL, TRAVEL, 0.6) / TRAVEL : raw > 1 ? 1 + rubberband((raw - 1) * TRAVEL, TRAVEL, 0.6) / TRAVEL : raw;
    position.tune(SPRINGS.drag);
    position.set(over);
    const on = flips(gesture.from, raw);
    if ((color.target === 1) !== on) haptic();
    color.set(on ? 1 : 0);
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId !== gesture?.id) return;
    const { from, x, moved, at } = gesture;
    gesture = null;
    ignoreClick = true;
    const next = moved ? flips(from, from + (event.clientX - x) / TRAVEL) : !state.checked();
    position.tune(SPRINGS.snap);
    position.set(next ? 1 : 0);
    color.set(next ? 1 : 0);
    if (next !== state.checked()) state.change(next);
    // A quick tap keeps the lens up long enough to be seen crossing.
    drop(moved ? 0 : Math.max(0, 200 - (performance.now() - at)));
  };
  const reset = () => {
    if (!gesture) return;
    const { id } = gesture;
    gesture = null;
    if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
    sync(state.checked());
    drop(0);
  };
  const cancel = (event: PointerEvent) => {
    if (event.pointerId === gesture?.id) reset();
  };
  const click = (event: MouseEvent) => {
    if (ignoreClick && event.detail !== 0) {
      ignoreClick = false;
      return;
    }
    ignoreClick = false;
    if (state.disabled()) return;
    // Keyboard / assistive activation
    event.preventDefault();
    const next = !state.checked();
    lift.set(1);
    drop(220);
    state.change(next);
    sync(next);
  };

  const unguard = guardSelection(el);
  el.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', cancel);
  el.addEventListener('click', click);
  el.addEventListener('lostpointercapture', cancel);
  window.addEventListener('blur', reset);
  const destroy = () => {
    reset();
    clearTimeout(dropTimer);
    [position, lift, color, jelly].forEach((s) => s.stop());
    unguard();
    el.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
    el.removeEventListener('click', click);
    el.removeEventListener('lostpointercapture', cancel);
    window.removeEventListener('blur', reset);
  };
  return { sync, destroy, cancel: reset };
}

import { whenBaked } from '../../engine/refraction';
import { clamp, createSpring, rubberband, springFrom } from '../../engine/spring';
import type { GlassSheetDetent } from './types';

const OPEN = springFrom(0.42, 0.86);
const CLOSE = springFrom(0.34, 1);
const SNAP = springFrom(0.4, 0.84);

interface ModalStack {
  sheets: HTMLElement[];
  locks: number;
  overflow: string;
}

const modalStacks = new WeakMap<Document, ModalStack>();

function registerDialog(sheet: HTMLDivElement, contained: boolean) {
  const owner = sheet.ownerDocument;
  const opener = owner.activeElement;
  const body = owner.body;
  const stack = modalStacks.get(owner) ?? { sheets: [], locks: 0, overflow: '' };
  modalStacks.set(owner, stack);
  if (!contained && stack.locks++ === 0) {
    stack.overflow = body.style.overflow;
    body.style.overflow = 'hidden';
  }
  stack.sheets.push(sheet);
  const isTop = () => stack.sheets.at(-1) === sheet;
  sheet.focus({ preventScroll: true });
  return {
    isTop,
    release() {
      const canRestoreFocus = isTop()
        && (sheet.contains(owner.activeElement) || owner.activeElement === body);
      stack.sheets.splice(stack.sheets.indexOf(sheet), 1);
      if (!contained && --stack.locks === 0 && body.style.overflow === 'hidden') {
        body.style.overflow = stack.overflow;
      }
      if (canRestoreFocus && opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    },
  };
}

interface SheetMotionOptions {
  detents: readonly GlassSheetDetent[];
  contained: boolean;
  onDismiss: () => void;
  onHidden: () => void;
}

export function attachSheetMotion(
  sheet: HTMLDivElement,
  scrim: HTMLDivElement,
  layer: HTMLDivElement,
  { detents, contained, onDismiss, onHidden }: SheetMotionOptions,
) {
  let height = 0;
  let hidden = 0;
  let stops: number[] = [0];
  let rest = 0;
  let medium = 0;
  let closing = false;
  let started = false;
  let stale = false;
  let bake = 0;
  let frame: number | undefined;

  function measure() {
    height = sheet.offsetHeight || 400;
    const top = sheet.offsetTop;
    hidden = layer.clientHeight - top + 24;
    medium = Math.max(0, layer.clientHeight * 0.5 - top);
    stops = detents.length
      ? detents.map(detent => detent === 'large' ? 0 : medium).sort((a, b) => a - b)
      : [0];
    rest = detents.includes('medium') ? medium : stops[0];
  }

  function paint(y: number) {
    sheet.style.transform = `translateY(${y}px)`;
    const dim = detents.includes('medium') && medium > 0
      ? clamp(1 - y / medium, 0, 1)
      : clamp(1 - y / Math.max(1, height), 0, 1);
    scrim.style.opacity = String(dim);
    if (detents.length) sheet.toggleAttribute('data-raised', y <= 1);
  }

  measure();
  const position = createSpring(hidden, OPEN, (y) => {
    paint(y);
    if (closing && y >= hidden - 1) onHidden();
  });

  function go(y: number, feel: typeof OPEN) {
    position.tune(feel);
    position.set(y);
  }

  function raiseFromStart() {
    const currentBake = ++bake;
    void whenBaked().then(() => {
      if (stale || closing || currentBake !== bake) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        if (stale || closing || currentBake !== bake) return;
        started = true;
        measure();
        position.set(hidden, true);
        go(rest, OPEN);
      });
    });
  }

  paint(hidden);
  raiseFromStart();

  let gesture: { id: number; y: number; from: number; resting: number; t: number; v: number; last: number } | null = null;

  function down(event: PointerEvent) {
    if (event.defaultPrevented || !event.isPrimary || event.button !== 0 || closing) return;
    const target = event.target as Element;
    const raised = position.value <= 1;
    if (raised && !target.closest('.lg-sheet__grabber-zone') && sheet.scrollTop > 0) return;
    if (target.closest('input, textarea, button, a, [role="slider"], [role="switch"]')) return;
    position.stop();
    gesture = {
      id: event.pointerId,
      y: event.clientY,
      from: position.value,
      resting: position.target,
      t: event.timeStamp,
      v: 0,
      last: position.value,
    };
    try { sheet.setPointerCapture(event.pointerId); } catch { /* The pointer may already be gone. */ }
  }

  function move(event: PointerEvent) {
    if (event.pointerId !== gesture?.id) return;
    const raw = gesture.from + event.clientY - gesture.y;
    const y = raw < 0 ? rubberband(raw, height, 0.3) : raw;
    const dt = Math.max(1, event.timeStamp - gesture.t);
    gesture.v = gesture.v * 0.2 + ((y - gesture.last) / dt) * 0.8;
    gesture.t = event.timeStamp;
    gesture.last = y;
    position.set(y, true);
  }

  function clearGesture() {
    const previous = gesture;
    gesture = null;
    if (previous && sheet.hasPointerCapture(previous.id)) sheet.releasePointerCapture(previous.id);
    return previous;
  }

  function close() {
    if (closing) return;
    closing = true;
    clearGesture();
    bake++;
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    go(hidden, CLOSE);
  }

  function nearestStop(projected: number) {
    return stops.reduce((best, stop) => Math.abs(stop - projected) < Math.abs(best - projected) ? stop : best, stops[0]);
  }

  function up(event: PointerEvent) {
    if (event.pointerId !== gesture?.id) return;
    const { v, last } = gesture;
    clearGesture();
    const projected = last + v * 180;
    const lowest = stops[stops.length - 1];
    if (projected > lowest + (hidden - lowest) * 0.45 || (v > 0.9 && last >= lowest - 4)) {
      close();
      onDismiss();
      return;
    }
    go(nearestStop(projected), SNAP);
  }

  function cancel(event: PointerEvent) {
    if (event.pointerId !== gesture?.id) return;
    const { resting } = gesture;
    clearGesture();
    go(nearestStop(resting), SNAP);
  }

  const dialog = registerDialog(sheet, contained);
  function key(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented || closing || !dialog.isTop()) return;
    onDismiss();
    event.preventDefault();
  }

  const observer = new ResizeObserver(() => {
    if (!started) return;
    const oldStops = stops;
    const { target } = position;
    const index = oldStops.indexOf(target);
    measure();
    if (!closing && !gesture) go(index >= 0 ? stops[Math.min(index, stops.length - 1)] : rest, SNAP);
  });
  observer.observe(layer);
  observer.observe(sheet);
  sheet.addEventListener('pointerdown', down);
  sheet.addEventListener('pointermove', move);
  sheet.addEventListener('pointerup', up);
  sheet.addEventListener('pointercancel', cancel);
  sheet.addEventListener('lostpointercapture', cancel);
  window.addEventListener('keydown', key);

  return {
    close,
    reopen() {
      if (!closing) return;
      closing = false;
      if (started) go(rest, OPEN);
      else raiseFromStart();
    },
    destroy() {
      stale = true;
      clearGesture();
      if (frame !== undefined) cancelAnimationFrame(frame);
      position.stop();
      observer.disconnect();
      sheet.removeEventListener('pointerdown', down);
      sheet.removeEventListener('pointermove', move);
      sheet.removeEventListener('pointerup', up);
      sheet.removeEventListener('pointercancel', cancel);
      sheet.removeEventListener('lostpointercapture', cancel);
      window.removeEventListener('keydown', key);
      dialog.release();
    },
  };
}

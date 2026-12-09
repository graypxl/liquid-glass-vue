import { onBeforeUnmount, onMounted, shallowRef } from 'vue';
import { useNativeSelector } from './selector';

interface NativeTouch {
  identifier: number;
  clientX?: number;
  clientY?: number;
  pageX?: number;
  pageY?: number;
}

export interface NativeTouchEvent {
  touches?: ArrayLike<NativeTouch>;
  changedTouches?: ArrayLike<NativeTouch>;
}

interface Contact {
  id: number;
  x: number;
  y?: number;
}

export interface TouchSample {
  x: number;
  y?: number;
  dx: number;
  dy: number;
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function rubberband(offset: number, reach: number) {
  return Math.sign(offset) * reach * (1 - 1 / (1 + Math.abs(offset) * 0.55 / reach));
}

function coordinate(primary?: number, fallback?: number) {
  if (primary !== undefined && Number.isFinite(primary)) return primary;
  if (fallback !== undefined && Number.isFinite(fallback)) return fallback;
}

export function createOwnedTouch() {
  let contact: Contact | undefined;

  function find(touches?: ArrayLike<NativeTouch>) {
    if (!touches || !contact) return;
    const id = contact.id;
    return Array.from(touches).find(point => point.identifier === id);
  }

  function sample(point?: NativeTouch): TouchSample | undefined {
    if (!contact || !point) return;
    const x = coordinate(point.clientX, point.pageX);
    if (x === undefined) return;
    const y = coordinate(point.clientY, point.pageY);
    return { x, y, dx: x - contact.x, dy: y === undefined || contact.y === undefined ? 0 : y - contact.y };
  }

  return {
    get active() { return contact !== undefined; },
    start(event: NativeTouchEvent) {
      if (contact) return;
      const point = event.changedTouches?.[0] ?? event.touches?.[0];
      const x = coordinate(point?.clientX, point?.pageX);
      if (!point || x === undefined) return;
      contact = { id: point.identifier, x, y: coordinate(point.clientY, point.pageY) };
      return sample(point);
    },
    move(event: NativeTouchEvent) {
      return sample(find(event.changedTouches) ?? (event.changedTouches?.length ? undefined : find(event.touches)));
    },
    end(event: NativeTouchEvent): { sample?: TouchSample } | undefined {
      if (!contact) return;
      const point = find(event.changedTouches);
      if (!point && (!event.touches || find(event.touches))) return;
      const final = sample(point);
      contact = undefined;
      return { sample: final };
    },
    cancel(event?: NativeTouchEvent) {
      if (!contact) return false;
      if (event && !find(event.changedTouches)
        && (find(event.touches) || (!event.touches && event.changedTouches?.length))) {
        return false;
      }
      contact = undefined;
      return true;
    },
  };
}

interface TrackBounds { width: number; left?: number }

export function useTrackBounds(prefix: string) {
  const { measurementClass, measure: measureTarget } = useNativeSelector(prefix);
  const bounds = shallowRef<TrackBounds>();
  let revision = 0;
  let mounted = false;

  function measure() {
    if (!mounted) return;
    const current = ++revision;
    measureTarget(rect => {
      if (!mounted || current !== revision || !rect?.width) return;
      bounds.value = { width: rect.width, left: rect.left };
    });
  }

  onMounted(() => {
    mounted = true;
    measure();
    uni.onWindowResize?.(measure);
  });
  onBeforeUnmount(() => {
    mounted = false;
    uni.offWindowResize?.(measure);
  });

  return { bounds, measure, measurementClass };
}

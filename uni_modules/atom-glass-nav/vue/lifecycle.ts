import { watchPostEffect, type Ref } from 'vue';
import { attachPress, type PressOptions } from '../engine/press';
import { attachRefraction, type GlassShape } from '../engine/refraction';

interface RefractionOptions {
  enabled?: () => boolean;
  mirror?: Ref<HTMLElement | null>;
  mirrorActive?: () => boolean;
}

/** Keeps a browser surface attached to the current Vue-rendered element. */
export function useRefraction(
  element: Ref<HTMLElement | null>,
  shape: () => GlassShape = () => ({}),
  options: RefractionOptions = {},
) {
  watchPostEffect(cleanup => {
    const target = element.value;
    if (!target || options.enabled?.() === false) return;
    cleanup(attachRefraction(target, shape(), options.mirror?.value ?? undefined, options.mirrorActive));
  });
}

/** Reconnects the native pointer listeners when the element or its options change. */
export function usePress(element: Ref<HTMLElement | null>, options: () => PressOptions = () => ({})) {
  watchPostEffect(cleanup => {
    const target = element.value;
    if (target) cleanup(attachPress(target, options()));
  });
}

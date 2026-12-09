import { nextTick, onBeforeUnmount, useId, type Ref } from 'vue';

const surfaces = '.device__bottom, .stage__column > .lg-track, .lg-menu-surface, .playground__dock > .lg-nav';
const items = '.lg-track__item, .device__action, .lg-menu__item';

export function useLandingPreviewMorph(preview: Ref<HTMLElement | null>) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const originals = new Map<HTMLElement, { name: string; className: string }>();
  let revision = 0;
  let pending: (() => void) | undefined;
  let running: ViewTransition | undefined;
  let fallback: Animation | undefined;

  function reset() {
    originals.forEach(({ name, className }, element) => {
      element.style.setProperty('view-transition-name', name);
      element.style.setProperty('view-transition-class', className);
    });
    originals.clear();
  }

  function mark(element: HTMLElement, name: string, className?: string) {
    if (!originals.has(element)) {
      originals.set(element, {
        name: element.style.getPropertyValue('view-transition-name'),
        className: element.style.getPropertyValue('view-transition-class'),
      });
    }
    element.style.setProperty('view-transition-name', name);
    if (className) element.style.setProperty('view-transition-class', className);
  }

  function markPreview(area: HTMLElement) {
    const nav = document.querySelector<HTMLElement>('.nav-wrap');
    if (nav) mark(nav, 'site-nav');
    area.querySelectorAll<HTMLElement>(surfaces).forEach((element, index) => {
      const name = `preview-${id}-${index}`;
      mark(element, name);
      element.querySelectorAll<HTMLElement>(items).forEach((item, itemIndex) => {
        if (item.closest('[data-lg-copy]')) return;
        const label = item.getAttribute('aria-label') ?? item.textContent ?? String(itemIndex);
        mark(item, `${name}-${label.replace(/[^a-zA-Z0-9_-]/g, '-')}`, 'preview-item');
      });
    });
  }

  function change(update: () => void) {
    pending?.();
    pending = undefined;
    running?.skipTransition();
    fallback?.cancel();
    reset();
    const current = ++revision;
    const area = preview.value;
    if (!area || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update();
      return;
    }

    if (!document.startViewTransition) {
      update();
      void nextTick(() => {
        if (current !== revision) return;
        fallback = area.animate?.([{ opacity: 0.65, translate: '0 5px' }, { opacity: 1, translate: '0 0' }], {
          duration: 300, easing: 'ease-out',
        });
      });
      return;
    }

    markPreview(area);
    pending = update;
    const transition = document.startViewTransition(async () => {
      if (current !== revision) return;
      pending?.();
      pending = undefined;
      await nextTick();
      if (current === revision) markPreview(area);
    });
    running = transition;
    void transition.ready.catch(() => {});
    void transition.finished.catch(() => {}).finally(() => {
      if (current !== revision) return;
      reset();
      running = undefined;
    });
  }

  onBeforeUnmount(() => {
    revision++;
    pending = undefined;
    running?.skipTransition();
    fallback?.cancel();
    reset();
  });

  return change;
}

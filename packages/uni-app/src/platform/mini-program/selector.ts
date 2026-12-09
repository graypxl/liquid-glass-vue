import { getCurrentInstance } from 'vue';

type SelectorQuery = ReturnType<typeof uni.createSelectorQuery>;

export function useNativeSelector(prefix: string) {
  const instance = getCurrentInstance()!;
  const measurementClass = `${prefix}-${instance.uid}`;

  function measure(callback: (rect?: UniApp.NodeInfo) => void) {
    let query: SelectorQuery;
    // #ifndef MP-ALIPAY
    query = uni.createSelectorQuery().in(instance.proxy);
    // #endif
    // #ifdef MP-ALIPAY
    // Alipay's global selector ignores `.in(component)`.
    const proxy = instance.proxy as { createSelectorQuery?: () => SelectorQuery } | null;
    query = proxy?.createSelectorQuery?.() ?? uni.createSelectorQuery();
    // #endif
    query.select(`.${measurementClass}`).boundingClientRect().exec(results => callback(results?.[0]));
  }

  return { measurementClass, measure };
}

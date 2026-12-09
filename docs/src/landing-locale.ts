export const isChinese = typeof document !== 'undefined' && document.documentElement.lang === 'zh-CN';

export function tr(english: string, chinese: string) {
  return isChinese ? chinese : english;
}

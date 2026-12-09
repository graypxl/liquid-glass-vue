import type { Locator } from '@playwright/test';

export function sheetTopFraction(sheet: Locator) {
  return sheet.evaluate(element => {
    const layer = element.parentElement!.getBoundingClientRect();
    return (element.getBoundingClientRect().top - layer.top) / layer.height;
  });
}

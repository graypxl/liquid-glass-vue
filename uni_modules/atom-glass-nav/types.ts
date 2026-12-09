import type { StyleValue, VNodeChild } from 'vue';

export interface GlassNavItem {
  label: string;
  icon?: VNodeChild;
  activeIcon?: VNodeChild;
}

export interface GlassNavProps {
  items: readonly GlassNavItem[];
  activeIndex?: number;
  intensity?: number;
  showLabels?: boolean;
  className?: string;
  style?: StyleValue;
  'aria-label'?: string;
  onChange?: (index: number) => void;
}

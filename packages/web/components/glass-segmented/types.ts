import type { StyleValue, VNodeChild } from 'vue';

export interface GlassSegmentedOption {
  label: string;
  icon?: VNodeChild;
}

export interface GlassSegmentedProps {
  options: readonly (string | GlassSegmentedOption)[];
  value: number;
  size?: 'sm' | 'md';
  intensity?: number;
  className?: string;
  style?: StyleValue;
  'aria-label'?: string;
  onChange?: (value: number) => void;
}

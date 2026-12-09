import type { InputHTMLAttributes, VNodeChild } from 'vue';

export interface GlassSliderProps
  extends Omit<InputHTMLAttributes, 'type' | 'value' | 'min' | 'max' | 'onChange'> {
  value?: number;
  min?: number;
  max?: number;
  /** Continuous dragging by default; a numeric step snaps to increments. */
  step?: InputHTMLAttributes['step'];
  intensity?: number;
  tint?: string;
  /** Kept for upstream API compatibility. */
  shimmer?: boolean;
  /** Kept for upstream API compatibility. */
  thickness?: number;
  /** Set false for the Control Center block. */
  showThumb?: boolean;
  icon?: VNodeChild;
  label?: string;
  className?: string;
  onChange?: (value: number) => void;
}

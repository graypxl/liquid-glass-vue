import type { InputHTMLAttributes, VNodeChild } from 'vue';

export type GlassInputChangeEvent = Event & { target: HTMLInputElement };

export interface GlassInputProps extends Omit<InputHTMLAttributes, 'onChange' | 'value' | 'type'> {
  /** Refraction strength from 1 to 10. Default 5. */
  intensity?: number;
  /** Colour for the caret and focus glow. */
  tint?: string;
  type?: string;
  value?: string;
  modelValue?: string;
  label?: string;
  icon?: VNodeChild;
  trailing?: VNodeChild;
  className?: string;
  onChange?: (event: GlassInputChangeEvent) => void;
  /** Replaces the default behaviour of emitting an empty input value. */
  onClear?: () => void;
}

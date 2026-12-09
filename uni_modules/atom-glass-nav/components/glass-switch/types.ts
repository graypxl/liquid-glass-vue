import type { ButtonHTMLAttributes } from 'vue';

export interface GlassSwitchProps
  extends Omit<ButtonHTMLAttributes, 'onChange' | 'value' | 'defaultValue'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  tint?: string;
  intensity?: number;
  className?: string;
}

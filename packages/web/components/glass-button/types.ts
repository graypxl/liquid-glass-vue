import type { ButtonHTMLAttributes, StyleValue, VNodeChild } from 'vue';

export type GlassButtonSize = 'sm' | 'md' | 'lg';
export type GlassButtonVariant =
  | 'glass' | 'default' | 'clear' | 'ghost'
  | 'tinted' | 'tinted-filled' | 'filled' | 'destructive';

export interface GlassButtonProps extends ButtonHTMLAttributes {
  /** Refraction strength from 1 (subtle) to 10 (heavy). Default 5. */
  intensity?: number;
  /** Any CSS colour. Colours the label when tinted or the fill when filled. */
  tint?: string;
  /** Light bloom under the pointer. Default true. */
  shimmer?: boolean;
  /** Rim bevel scale. Default 1. */
  thickness?: number;
  size?: GlassButtonSize;
  variant?: GlassButtonVariant;
  /** Gives the label or the filled variant an alert colour. */
  destructive?: boolean;
  icon?: VNodeChild;
  /** Renders a native anchor instead of a button. */
  href?: string;
  target?: string;
  rel?: string;
  children?: VNodeChild;
  className?: string;
  style?: StyleValue;
  onPointerDown?: (event: PointerEvent) => void;
}

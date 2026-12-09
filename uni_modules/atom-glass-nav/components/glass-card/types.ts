import type { HTMLAttributes, VNodeChild } from 'vue';

export interface GlassCardProps extends HTMLAttributes {
  /** Refraction strength from 1 to 10. Default 5. */
  intensity?: number;
  /** CSS colour washed over the glass. */
  tint?: string;
  /** Retained for API compatibility. */
  shimmer?: boolean;
  thickness?: number;
  padding?: string;
  radius?: string;
  variant?: 'regular' | 'clear';
  children?: VNodeChild;
  className?: string;
}

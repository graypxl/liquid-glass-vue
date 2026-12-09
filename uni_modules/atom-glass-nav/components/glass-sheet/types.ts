import type { VNodeChild } from 'vue';

export type GlassSheetDetent = 'medium' | 'large';

export interface GlassSheetProps {
  open: boolean;
  onClose?: () => void;
  intensity?: number;
  tint?: string;
  container?: HTMLElement | null;
  detents?: readonly GlassSheetDetent[];
  'aria-label'?: string;
  children?: VNodeChild;
}

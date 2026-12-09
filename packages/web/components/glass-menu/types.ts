import type { VNodeChild } from 'vue';

export interface GlassMenuItem {
  label: VNodeChild;
  icon?: VNodeChild;
  /** Presents a menuitemradio whose checked state is announced by assistive technology. */
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface GlassMenuProps {
  icon?: VNodeChild;
  items: readonly GlassMenuItem[];
  'aria-label': string;
  align?: 'start' | 'end';
  size?: 'sm' | 'md' | 'lg';
  width?: number;
  check?: VNodeChild;
  className?: string;
}

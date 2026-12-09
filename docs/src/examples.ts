import { defineComponent, h, onBeforeUnmount, ref, type Component } from 'vue';
import {
  GlassButton, GlassCard, GlassInput, GlassMenu, GlassNav,
  GlassSegmented, GlassSheet, GlassSlider, GlassSwitch,
  type GlassButtonProps, type GlassNavItem, type GlassSliderProps,
} from '../../packages/vue/src';
import { icon } from './icons';

type DemoButtonProps = Pick<GlassButtonProps, 'variant' | 'size' | 'icon' | 'tint' | 'destructive' | 'onClick'> & { disabled?: boolean };
const button = (text: string, props: DemoButtonProps = {}) => h(GlassButton, props, { default: () => text });
const searchIcon = () => icon('magnifying-glass-bold', 22);

const SaveButton = defineComponent(() => {
  const saving = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onBeforeUnmount(() => clearTimeout(timer));

  return () => button(saving.value ? 'Saving…' : 'Save', {
    variant: 'filled', disabled: saving.value, onClick() {
      saving.value = true;
      timer = setTimeout(() => saving.value = false, 1200);
    },
  });
});

function switchExample(tint?: string) {
  return defineComponent(() => {
    const checked = ref(true);
    return () => h(GlassSwitch, {
      checked: checked.value, tint, 'aria-label': 'Example switch',
      onChange: next => checked.value = next,
    });
  });
}

const LiveActivities = defineComponent(() => {
  const checked = ref(true);
  return () => h(GlassCard, { class: 'docs__preview-card', padding: '6px 18px', radius: '24px' }, {
    default: () => h('label', { class: 'setting' }, [
      h('span', { class: 'setting__label' }, 'Live Activities'),
      h(GlassSwitch, { checked: checked.value, onChange: next => checked.value = next }),
    ]),
  });
});

type DemoSliderProps = Pick<GlassSliderProps, 'aria-label' | 'min' | 'max' | 'showThumb' | 'icon' | 'label' | 'tint'> & { step?: number };
function sliderExample(initial: number, props: DemoSliderProps) {
  return defineComponent(() => {
    const value = ref(initial);
    return () => h(GlassSlider, { ...props, value: value.value, onChange: next => value.value = next });
  });
}
const Volume = sliderExample(40, { 'aria-label': 'Volume' });

function segmentedExample(options: (string | { label: string; icon: ReturnType<typeof icon> })[], ariaLabel: string, size: 'sm' | 'md' = 'md') {
  return defineComponent(() => {
    const value = ref(0);
    return () => h(GlassSegmented, { options, value: value.value, size, 'aria-label': ariaLabel, onChange: next => value.value = next });
  });
}

const tabs: GlassNavItem[] = [
  { label: 'Home', icon: icon('compass-fill', 22) },
  { label: 'Saved', icon: icon('bookmark-simple-fill', 22) },
  { label: 'Favorites', icon: icon('heart-fill', 22) },
  { label: 'Search', icon: searchIcon() },
];
function tabsExample(showLabels = true, search = false) {
  return defineComponent(() => {
    const activeIndex = ref(0);
    const items = search ? tabs.slice(0, 3) : tabs;
    return () => h('div', { class: 'docs__preview-row' }, [
      h(GlassNav, { items, activeIndex: activeIndex.value, showLabels, 'aria-label': 'Sections', onChange: next => activeIndex.value = next }),
      search ? h(GlassButton, { size: 'lg', icon: searchIcon(), 'aria-label': 'Search' }) : null,
    ]);
  });
}

const SortMenu = defineComponent(() => {
  const sort = ref('Date');
  return () => h(GlassMenu, {
    icon: icon('list-bold', 18),
    ariaLabel: 'Sort by',
    items: ['Date', 'Name', 'Size'].map(label => ({ label, checked: label === sort.value, onSelect: () => sort.value = label })),
  });
});

function actionMenu(placement = false) {
  return () => h(GlassMenu, {
    icon: icon('dots-three-bold', 18),
    ariaLabel: 'More',
    ...(placement ? { align: 'start' as const, size: 'sm' as const, width: 260 } : {}),
    items: [
      { label: 'Share', icon: icon('export-bold', 17) },
      { label: 'Duplicate', icon: icon('copy-bold', 17) },
      { label: 'Favourite', icon: icon('star-fill', 17) },
      { label: 'Delete', icon: icon('x-bold', 17), destructive: true },
    ],
  });
}

function inputExample(kind: 'search' | 'label' | 'icon') {
  return defineComponent(() => {
    const text = ref(kind === 'icon' ? 'hello@example.com' : '');
    const inputProps = kind === 'search'
      ? { type: 'search', placeholder: 'Search', trailing: icon('microphone-fill', 17), 'aria-label': 'Search' }
      : kind === 'label'
        ? { label: 'Name', placeholder: 'Your name' }
        : {
            icon: icon('heart-bold', 17), type: 'email', placeholder: 'Email',
            onClear: () => text.value = '', tint: '#30d158', 'aria-label': 'Email',
          };
    return () => h(GlassInput, { ...inputProps, value: text.value, 'onUpdate:value': next => text.value = next });
  });
}

function sheetExample(label: string, detents = false) {
  return defineComponent(() => {
    const open = ref(false);
    const frame = ref<HTMLDivElement | null>(null);
    return () => h('div', { ref: frame, class: 'docs__preview-frame' }, [
      button(label, { variant: 'filled', onClick: () => open.value = true }),
      h(GlassSheet, {
        open: open.value, container: frame.value, onClose: () => open.value = false,
        detents: detents ? ['medium', 'large'] : undefined, 'aria-label': label,
      }, {
        default: () => h('div', { class: 'docs__preview-sheet' }, [
          h('strong', label),
          h('p', detents ? 'Drag up for full height, down to close.' : 'Swipe down or tap outside to close.'),
          button('Done', { onClick: () => open.value = false }),
        ]),
      }),
    ]);
  });
}

export const examples: Record<string, Component> = {
  'button:Variants': () => [
    button('Glass'),
    button('Clear', { variant: 'clear' }),
    button('Tinted', { variant: 'tinted' }),
    button('Filled', { variant: 'filled' }),
    button('Tinted filled', { variant: 'tinted-filled', tint: '#af52de' }),
  ],
  'button:Any colour': () => [
    button('Burgundy label', { variant: 'tinted', tint: '#c2255c' }),
    button('Purple fill', { variant: 'filled', tint: '#af52de' }),
  ],
  'button:Destructive': () => [
    button('Delete', { destructive: true }),
    button('Delete', { destructive: true, variant: 'filled' }),
  ],
  'button:Icons': () => [
    button('New note', { icon: icon('plus-bold', 18) }),
    h(GlassButton, { icon: icon('plus-bold', 18), 'aria-label': 'Add' }),
  ],
  'button:Sizes': () => [
    button('Small', { size: 'sm' }),
    button('Medium', { size: 'md' }),
    button('Large', { size: 'lg' }),
  ],
  'button:Handling clicks': SaveButton,
  'switch:Controlled': switchExample(),
  'switch:Uncontrolled': () => h(GlassSwitch, { defaultChecked: true, 'aria-label': 'Bluetooth' }),
  'switch:Custom on colour': switchExample('#ff9f0a'),
  'switch:In a settings list, with a visible label': LiveActivities,
  'switch:Disabled': () => h(GlassSwitch, { checked: true, disabled: true, 'aria-label': 'Managed by your organisation' }),
  'slider:Track with a lens thumb': Volume,
  'slider:Control Center block': sliderExample(64, { showThumb: false, icon: icon('sun-fill', 18), label: 'Display' }),
  'slider:Range, steps and colour': sliderExample(20, { min: 10, max: 30, step: 5, tint: '#ff9f0a', 'aria-label': 'Temperature' }),
  'segmented:Text segments': segmentedExample(['Chat', 'Work', 'Study'], 'Mode'),
  'segmented:With icons': segmentedExample([{ label: 'Light', icon: icon('sun-fill', 16) }, { label: 'Dark', icon: icon('moon-fill', 16) }], 'Appearance'),
  'segmented:Compact': segmentedExample(['Day', 'Week', 'Month'], 'Range', 'sm'),
  'tab-bar:Icons and Labels': tabsExample(),
  'tab-bar:Icons Only': tabsExample(false),
  'tab-bar:Tabs plus a separate search button': tabsExample(true, true),
  'menu:Actions': actionMenu(),
  'menu:Choices with a checkmark': SortMenu,
  'menu:Placement and size': actionMenu(true),
  'input:Search': inputExample('search'),
  'input:Text field with a label': inputExample('label'),
  'input:Custom icon and clear behaviour': inputExample('icon'),
  'card:Regular and clear': () => [
    h(GlassCard, { class: 'docs__preview-card' }, { default: () => 'Frosted panel' }),
    h(GlassCard, { class: 'docs__preview-card', variant: 'clear' }, { default: () => 'See-through panel' }),
  ],
  'card:Spacing, corners and tint': () => h(GlassCard, {
    class: 'docs__preview-card', padding: '20px', radius: '32px', tint: 'rgb(255 55 95 / 0.18)',
  }, { default: () => [
    h('strong', 'Now playing'),
    h(Volume),
    h('span', { class: 'docs__preview-meta' }, [icon('music-note-fill', 14), ' Sunset mix ', icon('check-bold', 14)]),
  ] }),
  'sheet:Fits its content': sheetExample('Details'),
  'sheet:Half height, then full screen': sheetExample('Comments', true),
  'sheet:Inside a container': sheetExample('Inside this box'),
};

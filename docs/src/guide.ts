import { name, version } from '../../package.json';
import { snippets } from './snippets';
export { quickStart } from './snippets';

export const installCommand = `npm install ./${name}-${version}.tgz`;

// Guide structure adapted from The Atom's MIT-licensed documentation.
type Prop = { name: string; type: string; default?: string; description: string };
type Example = { title: string; code: string };
type Guide = {
  name: string;
  /** Anchor on the docs page and in the README. */
  id: string;
  title: string;
  summary: string;
  examples: Example[];
  props: Prop[];
  /** Extra props passed straight through to the underlying element. */
  passthrough?: string;
  notes?: string[];
};

const intensity: Prop = { name: 'intensity', type: 'number (1–10)', default: '5', description: 'Refraction strength, from subtle to heavy.' };

export const guides: Guide[] = [
  {
    name: 'GlassButton',
    id: 'button',
    title: 'Button',
    summary: 'A pill, or a circle when it has an icon and no label. It swells under the finger, leans toward a drag and wobbles as it settles.',
    examples: [
      { title: 'Variants', code: snippets.button[0] },
      { title: 'Any colour', code: snippets.button[1] },
      { title: 'Destructive', code: snippets.button[2] },
      { title: 'Icons', code: snippets.button[3] },
      { title: 'Sizes', code: snippets.button[4] },
      { title: 'Handling clicks', code: snippets.button[5] },
    ],
    props: [
      { name: 'variant', type: "'glass' | 'clear' | 'tinted' | 'tinted-filled' | 'filled'", default: "'glass'", description: 'Regular glass, see-through glass, glass with a coloured label, a soft wash of the colour with a matching label, or a solid colour.' },
      { name: 'tint', type: 'string', default: 'accent blue', description: 'Any CSS colour. Colours the label for `tinted` and the fill for `filled`.' },
      { name: 'destructive', type: 'boolean', default: 'false', description: 'Red label, or a red fill with `filled`, for delete and other irreversible actions.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Height: 36, 44 or 52 px.' },
      { name: 'icon', type: 'VNodeChild', description: 'Leading icon. With no children the button becomes a circle.' },
      { name: 'href', type: 'string', description: 'Renders a native anchor with optional `target` and `rel`.' },
      { name: 'shimmer', type: 'boolean', default: 'true', description: 'Light bloom under the finger while pressed.' },
      { name: 'thickness', type: 'number (1–4)', default: '1', description: 'Rim bevel scale. Wider bevels bend more of the backdrop.' },
      intensity,
    ],
    passthrough: 'native button attributes and events, including `disabled`, `type`, `aria-*` and `@click`',
    notes: ['Set `href` to render an anchor. Use the default slot for the label and `#icon` for an icon.'],
  },
  {
    name: 'GlassSwitch',
    id: 'switch',
    title: 'Toggle Switch',
    summary: 'An iOS toggle. On press the knob lifts into a clear lens that refracts the track. Tap it, or drag the knob with rubber-banding at the ends.',
    examples: [
      { title: 'Controlled', code: snippets.switch[0] },
      { title: 'Uncontrolled', code: snippets.switch[1] },
      { title: 'Custom on colour', code: snippets.switch[2] },
      { title: 'In a settings list, with a visible label', code: snippets.switch[3] },
      { title: 'Disabled', code: snippets.switch[4] },
    ],
    props: [
      { name: 'checked', type: 'boolean', description: 'On or off, when you control the state.' },
      { name: 'defaultChecked', type: 'boolean', description: 'Starting state, when the switch manages its own state.' },
      { name: '@change', type: '(checked: boolean) => void', description: 'Called with the new state after a tap or a drag.' },
      { name: 'tint', type: 'string', default: 'system green', description: 'On-state colour. Any CSS colour.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Dims the switch and ignores input.' },
      intensity,
    ],
    passthrough: 'other `<button>` props (`aria-label`, `id`, `class`, …)',
    notes: [
      'Space and Enter toggle the switch. Give it an `aria-label`, or wrap it in a `<label>` with visible text.',
      'Use `v-model:checked` to bind the switch to a value.',
    ],
  },
  {
    name: 'GlassSlider',
    id: 'slider',
    title: 'Slider',
    summary: 'A thin iOS track whose thumb lifts into a lens that magnifies the rail, or a Control Center block that fills and stretches under the finger.',
    examples: [
      { title: 'Track with a lens thumb', code: snippets.slider[0] },
      { title: 'Control Center block', code: snippets.slider[1] },
      { title: 'Range, steps and colour', code: snippets.slider[2] },
    ],
    props: [
      { name: 'value', type: 'number', default: '0', description: 'Current value.' },
      { name: '@change', type: '(value: number) => void', description: 'Called while dragging, with the full-precision value.' },
      { name: 'min', type: 'number', default: '0', description: 'Lowest value.' },
      { name: 'max', type: 'number', default: '100', description: 'Highest value.' },
      { name: 'step', type: "number | 'any'", default: "'any'", description: 'Continuous by default. A number snaps to fixed increments.' },
      { name: 'showThumb', type: 'boolean', default: 'true', description: '`true`: thin track with a lens thumb. `false`: Control Center block.' },
      { name: 'icon', type: 'VNodeChild', description: 'Icon inside the block slider.' },
      { name: 'label', type: 'string', description: 'Label inside the block slider. Its number is rounded for display.' },
      { name: 'tint', type: 'string', default: 'accent blue (white for blocks)', description: 'Fill colour.' },
      intensity,
    ],
    passthrough: 'other `<input type="range">` props (`aria-label`, `disabled`, `name`, …)',
    notes: [
      'Arrow keys, Page Up/Down, Home and End work as on a native range input.',
      'Use `v-model:value` to bind the slider to a value. The block variant also accepts an `#icon` slot.',
    ],
  },
  {
    name: 'GlassSegmented',
    id: 'segmented',
    title: 'Segmented Control',
    summary: 'A row of choices. On press the whole control swells and the selection becomes a lens you can drag between segments.',
    examples: [
      { title: 'Text segments', code: snippets.segmented[0] },
      { title: 'With icons', code: snippets.segmented[1] },
      { title: 'Compact', code: snippets.segmented[2] },
    ],
    props: [
      { name: 'options', type: 'readonly (string | GlassSegmentedOption)[]', description: 'Segment labels, or label and icon pairs.' },
      { name: 'value', type: 'number', description: 'Index of the selected segment.' },
      { name: '@change', type: '(index: number) => void', description: 'Called with the index of the newly selected segment.' },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Height: 28 or 36 px.' },
      intensity,
      { name: 'aria-label', type: 'string', description: 'Accessible name for the group.' },
      { name: 'class, className, style', type: '', description: 'Applied to the control.' },
    ],
    notes: ['Arrow keys, Home and End move the selection. Bind the selected index with `v-model:value`.'],
  },
  {
    name: 'GlassNav',
    id: 'tab-bar',
    title: 'Tab Bar',
    summary: 'A floating iOS 26 tab bar. The selection inflates into a lens you can drag across the tabs. Icons with labels, or icons only.',
    examples: [
      { title: 'Icons and Labels', code: snippets['tab-bar'][0] },
      { title: 'Icons Only', code: snippets['tab-bar'][1] },
      { title: 'Tabs plus a separate search button', code: snippets['tab-bar'][2] },
    ],
    props: [
      { name: 'items', type: 'readonly GlassNavItem[]', description: 'Each item accepts `label`, `icon` and `activeIcon`. Icons sit above their labels.' },
      { name: 'activeIndex', type: 'number', default: '0', description: 'Index of the selected tab.' },
      { name: '@change', type: '(index: number) => void', description: 'Called when a tab is tapped, or when the lens is dragged onto one.' },
      { name: 'showLabels', type: 'boolean', default: 'true', description: '`false` shows icons only.' },
      intensity,
      { name: 'aria-label', type: 'string', description: 'Accessible name for the tab list.' },
      { name: 'class, className, style', type: '', description: 'Applied to the bar.' },
    ],
    notes: [
      'Arrow keys, Home and End move between tabs. Position the bar yourself, for example `position: fixed; bottom: 24px`.',
      'Bind the selected index with `v-model:active-index`.',
    ],
  },
  {
    name: 'GlassMenu',
    id: 'menu',
    title: 'Menu',
    summary: 'A pull-down menu that grows out of its glass button and folds back into it with a jiggle. Slide a finger across the items to pick one.',
    examples: [
      { title: 'Actions', code: snippets.menu[0] },
      { title: 'Choices with a checkmark', code: snippets.menu[1] },
      { title: 'Placement and size', code: snippets.menu[2] },
    ],
    props: [
      { name: 'icon', type: 'VNodeChild', description: 'Icon on the trigger button, such as an ellipsis.' },
      { name: 'items', type: 'readonly GlassMenuItem[]', description: 'Menu rows. `checked` adds a trailing checkmark. `destructive` makes the label red. Use `onSelect` to handle a selection.' },
      { name: 'aria-label', type: 'string', default: "'Menu'", description: 'Accessible name for the trigger. Set a name that describes the menu.' },
      { name: 'align', type: "'start' | 'end'", default: "'end'", description: 'Edge of the trigger the menu grows from.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Trigger size, as for GlassButton.' },
      { name: 'width', type: 'number', default: '230', description: 'Menu width in px.' },
      { name: 'check', type: 'VNodeChild', description: 'Replaces the trailing checkmark icon.' },
      { name: 'class, className', type: 'string', description: 'Applied to the menu wrapper.' },
    ],
    notes: [
      'Escape or a tap outside closes the menu. Arrow keys move between items.',
      'Use the `#icon` and `#check` slots for custom trigger and checkmark icons.',
    ],
  },
  {
    name: 'GlassInput',
    id: 'input',
    title: 'Search and Text Field',
    summary: 'A glass text field with a leading icon, an optional trailing accessory and a clear button.',
    examples: [
      { title: 'Search', code: snippets.input[0] },
      { title: 'Text field with a label', code: snippets.input[1] },
      { title: 'Custom icon and clear behaviour', code: snippets.input[2] },
    ],
    props: [
      { name: 'type', type: 'string', default: "'text'", description: "Any input type. `'search'` adds a magnifier icon." },
      { name: 'value', type: 'string', description: 'Current text.' },
      { name: '@change', type: '(event: GlassInputChangeEvent) => void', description: 'The native event fired when the field text changes. Its target is the input element.' },
      { name: 'placeholder', type: 'string', description: 'Hint shown while empty.' },
      { name: 'label', type: 'string', description: 'Small label above the field.' },
      { name: 'icon', type: 'VNodeChild', description: 'Leading icon.' },
      { name: 'trailing', type: 'VNodeChild', description: 'Trailing accessory, such as a microphone.' },
      { name: '@clear', type: '() => void', description: 'Called by the clear button. Without it, clearing emits the change event with an empty input value.' },
      { name: 'tint', type: 'string', description: 'Caret and focus glow colour.' },
      intensity,
    ],
    passthrough: 'every other native `<input>` attribute, including `name`, `autofocus` and `disabled`',
    notes: ['Bind text with `v-model:value` or `v-model`. Use `#icon` and `#trailing` to provide accessory content.'],
  },
  {
    name: 'GlassCard',
    id: 'card',
    title: 'Card',
    summary: 'A refracting glass panel for grouping content and controls: frosted, or clear.',
    examples: [
      { title: 'Regular and clear', code: snippets.card[0] },
      { title: 'Spacing, corners and tint', code: snippets.card[1] },
    ],
    props: [
      { name: 'variant', type: "'regular' | 'clear'", default: "'regular'", description: 'Frosted or see-through glass.' },
      { name: 'padding', type: 'string', default: "'24px'", description: 'Inner padding, any CSS length.' },
      { name: 'radius', type: 'string', default: "'28px'", description: 'Corner radius, any CSS length.' },
      { name: 'tint', type: 'string', description: 'CSS colour washed over the glass.' },
      { name: 'thickness', type: 'number (1–4)', default: '1', description: 'Rim bevel scale.' },
      intensity,
    ],
    passthrough: 'native div attributes and events, including `class`, `style` and `@click`',
  },
  {
    name: 'GlassSheet',
    id: 'sheet',
    title: 'Sheet',
    summary: 'A floating bottom sheet with a spring entrance. Drag or flick it down to dismiss. With detents it opens at half height and drags up to full screen.',
    examples: [
      { title: 'Fits its content', code: snippets.sheet[0] },
      { title: 'Half height, then full screen', code: snippets.sheet[1] },
      { title: 'Inside a container', code: snippets.sheet[2] },
    ],
    props: [
      { name: 'open', type: 'boolean', description: 'Whether the sheet is shown.' },
      { name: '@close', type: '() => void', description: 'Called when the scrim is tapped, Escape is pressed or the sheet is swiped down.' },
      { name: 'detents', type: "Array<'medium' | 'large'>", description: "Resting heights. `['medium', 'large']` opens at half height. Unset: fits its content." },
      { name: 'container', type: 'HTMLElement | null', default: 'viewport', description: 'Positioned element to keep the sheet inside.' },
      { name: 'tint', type: 'string', description: 'CSS colour washed over the glass.' },
      { name: 'aria-label', type: 'string', description: 'Accessible name for the dialog.' },
      intensity,
    ],
    notes: ['Use the default slot for the sheet content. Bind visibility with `v-model:open`.'],
  },
];

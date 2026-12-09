<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { GlassButton } from '../../src';
import { highlight } from './highlight';
import { icon } from './icons';

const props = withDefaults(defineProps<{ code: string; label?: string }>(), { label: 'code' });
const tokens = computed(() => highlight(props.code));
const CodeTokens = () => tokens.value;
const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => copied.value = false, 1600);
  } catch {
    // Clipboard access can be blocked by the host browser.
  }
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="code-block">
    <pre><code><CodeTokens /></code></pre>
    <GlassButton
      class="code-block__copy" size="sm"
      :icon="icon(copied ? 'check-bold' : 'copy-bold', 15)"
      :aria-label="copied ? 'Copied' : 'Copy ' + label"
      @click="copy"
    />
  </div>
</template>

<script setup lang="ts">
import { GlassButton } from './components';
import PhoneButton from './PhoneButton.vue';
import { icon, type Palette } from './phone-data';

defineProps<{ palette: Palette; saved: boolean }>();
defineEmits<{ open: []; 'toggle-saved': [] }>();
</script>

<template>
  <article class="mock__card">
    <PhoneButton
      type="button"
      class="mock__tile"
      :style="{ backgroundColor: palette.color }"
      :aria-label="`Open ${palette.name} palette`"
      @click="$emit('open')"
    />
    <GlassButton
      class="mock__save"
      size="sm"
      :icon="icon(saved ? 'check' : 'bookmark', 17)"
      :aria-label="`${saved ? 'Unsave' : 'Save'} ${palette.name} palette`"
      :aria-pressed="saved"
      @click="$emit('toggle-saved')"
    />
  </article>
</template>

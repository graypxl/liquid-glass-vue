<script lang="ts">
import { defineComponent, h } from 'vue';

export default defineComponent({
  name: 'PhoneButton',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    // Keep a native button when the uni-app H5 template compiler rewrites tags.
    return () => h('button', attrs, slots.default?.());
  },
});
</script>

<script lang="ts">
export default {
  // #ifdef H5
  onLaunch() {
    document.documentElement.style.colorScheme = 'light dark';
  },
  // #endif
};
</script>

<style>
page, body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif;
}
</style>

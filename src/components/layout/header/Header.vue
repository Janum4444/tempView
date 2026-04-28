<template>
  <DesktopHeader />
</template>

<script lang="ts">
import DesktopHeader from './desktop/DesktopHeader.vue'

export default {
  components: {
    DesktopHeader,
  },
  computed: {
    title() {
      return this.$route.meta.title
    },
  },
}
</script>

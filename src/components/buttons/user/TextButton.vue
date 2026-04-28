<template>
  <a>{{ text }}</a>
</template>

<script setup lang="ts">
defineProps<{
  text: string
}>()
</script>
<style scoped>
a {
  color: var(--ion-color-primary);
  cursor: pointer;

  font-weight: 400;
  font-size: 1rem;
  line-height: 1.5rem;

  &:hover {
    text-decoration: underline;
  }
}
</style>

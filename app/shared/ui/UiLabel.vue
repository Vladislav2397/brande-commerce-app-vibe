<script setup lang="ts">
defineProps<{
  htmlFor?: string
}>()
</script>

<template>
  <label :for="htmlFor" class="ui-label">
    <slot />
  </label>
</template>

<style scoped lang="scss">
.ui-label {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1;
  color: var(--foreground);
}
</style>

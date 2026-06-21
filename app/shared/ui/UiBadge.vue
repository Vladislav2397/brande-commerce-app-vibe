<script setup lang="ts">
import { cn } from '@shared/lib/cn'

type Variant = 'default' | 'secondary' | 'destructive' | 'outline'

defineProps<{
  variant?: Variant
}>()
</script>

<template>
  <span :class="cn('ui-badge', variant && `ui-badge--${variant}`)">
    <slot />
  </span>
</template>

<style scoped lang="scss">
.ui-badge {
  display: inline-flex;
  align-items: center;
  border-radius: 9999px;
  padding: 0.125rem 0.625rem;
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.25;
  border: 1px solid transparent;

  &--default {
    background-color: var(--primary);
    color: var(--primary-foreground);
  }

  &--secondary {
    background-color: var(--secondary);
    color: var(--secondary-foreground);
  }

  &--destructive {
    background-color: var(--destructive);
    color: var(--destructive-foreground);
  }

  &--outline {
    border-color: var(--border);
    color: var(--foreground);
  }
}
</style>

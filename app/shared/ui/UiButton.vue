<script setup lang="ts">
import { cn } from '@shared/lib/cn'

type Variant = 'default' | 'secondary' | 'outline' | 'destructive' | 'ghost'
type Size = 'default' | 'sm' | 'lg'

const props = withDefaults(defineProps<{
  variant?: Variant
  size?: Size
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
}>(), {
  variant: 'default',
  size: 'default',
  type: 'button',
  disabled: false,
  loading: false,
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="cn('ui-button', `ui-button--${variant}`, `ui-button--${size}`)"
  >
    <span v-if="loading" class="ui-button__spinner" />
    <slot />
  </button>
</template>

<style scoped lang="scss">
.ui-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: var(--radius);
  font-size: 0.875rem;
  font-weight: 500;
  transition: background-color 0.15s, color 0.15s, border-color 0.15s;
  cursor: pointer;
  border: 1px solid transparent;
  white-space: nowrap;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ring);
  }

  &--default {
    background-color: var(--primary);
    color: var(--primary-foreground);

    &:hover:not(:disabled) {
      background-color: #27272a;
    }
  }

  &--secondary {
    background-color: var(--secondary);
    color: var(--secondary-foreground);

    &:hover:not(:disabled) {
      background-color: #e4e4e7;
    }
  }

  &--outline {
    background-color: transparent;
    border-color: var(--border);
    color: var(--foreground);

    &:hover:not(:disabled) {
      background-color: var(--accent);
    }
  }

  &--destructive {
    background-color: var(--destructive);
    color: var(--destructive-foreground);

    &:hover:not(:disabled) {
      background-color: #dc2626;
    }
  }

  &--ghost {
    background-color: transparent;
    color: var(--foreground);

    &:hover:not(:disabled) {
      background-color: var(--accent);
    }
  }

  &--default {
    height: 2.5rem;
    padding: 0 1rem;
  }

  &--sm {
    height: 2.25rem;
    padding: 0 0.75rem;
    font-size: 0.8125rem;
  }

  &--lg {
    height: 2.75rem;
    padding: 0 1.5rem;
  }

  &__spinner {
    width: 1rem;
    height: 1rem;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>

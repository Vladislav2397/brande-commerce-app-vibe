<script setup lang="ts">
export type SortState = 'none' | 'asc' | 'desc'

defineProps<{
  label: string
  state: SortState
}>()

const emit = defineEmits<{
  toggle: []
}>()

const stateLabels: Record<SortState, string> = {
  none: 'Без сортировки',
  asc: 'По возрастанию',
  desc: 'По убыванию',
}
</script>

<template>
  <button
    type="button"
    class="ui-sort-header"
    :class="`ui-sort-header--${state}`"
    :aria-label="`${label}: ${stateLabels[state]}`"
    @click="emit('toggle')"
  >
    <span class="ui-sort-header__label">{{ label }}</span>
    <span class="ui-sort-header__icon" aria-hidden="true">
      <svg v-if="state === 'none'" class="ui-sort-header__svg" viewBox="0 0 16 16" fill="none">
        <path d="M4 6l4-4 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" />
        <path d="M4 10l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" />
      </svg>
      <svg v-else-if="state === 'asc'" class="ui-sort-header__svg" viewBox="0 0 16 16" fill="none">
        <path d="M4 10l4-4 4 4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else class="ui-sort-header__svg" viewBox="0 0 16 16" fill="none">
        <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>
  </button>
</template>

<style scoped lang="scss">
.ui-sort-header {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  font-weight: 500;
  color: inherit;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s;

  &:hover {
    color: var(--foreground);
  }

  &--asc,
  &--desc {
    color: var(--foreground);
  }

  &__label {
    line-height: 1.2;
  }

  &__icon {
    display: inline-flex;
    flex-shrink: 0;
  }

  &__svg {
    width: 0.875rem;
    height: 0.875rem;
  }
}
</style>

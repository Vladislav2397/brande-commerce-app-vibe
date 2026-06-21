<script setup lang="ts">
export interface HorizontalBarItem {
  label: string
  value: number
  meta?: string
  imageUrl?: string
}

const props = defineProps<{
  items: HorizontalBarItem[]
  formatValue?: (value: number) => string
}>()

const maxValue = computed(() => {
  const max = Math.max(...props.items.map((item) => item.value), 0)
  return max > 0 ? max : 1
})

function barWidth(value: number) {
  return `${(value / maxValue.value) * 100}%`
}

function displayValue(value: number) {
  return props.formatValue ? props.formatValue(value) : String(value)
}
</script>

<template>
  <ul v-if="items.length" class="ui-horizontal-bar-list">
    <li
      v-for="(item, index) in items"
      :key="`${item.label}-${index}`"
      class="ui-horizontal-bar-list__item"
    >
      <div class="ui-horizontal-bar-list__header">
        <div class="ui-horizontal-bar-list__label-wrap">
          <img
            v-if="item.imageUrl"
            :src="item.imageUrl"
            :alt="item.label"
            class="ui-horizontal-bar-list__thumb"
          >
          <span class="ui-horizontal-bar-list__label">{{ item.label }}</span>
        </div>
        <div class="ui-horizontal-bar-list__values">
          <span class="ui-horizontal-bar-list__value">{{ displayValue(item.value) }}</span>
          <span v-if="item.meta" class="ui-horizontal-bar-list__meta text-muted text-sm">
            {{ item.meta }}
          </span>
        </div>
      </div>
      <div class="ui-horizontal-bar-list__track">
        <div
          class="ui-horizontal-bar-list__bar"
          :style="{ width: barWidth(item.value) }"
        />
      </div>
    </li>
  </ul>

  <p v-else class="ui-horizontal-bar-list__empty text-muted text-sm">
    Нет данных для отображения
  </p>
</template>

<style scoped lang="scss">
.ui-horizontal-bar-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 1rem;

  &__item {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  &__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }

  &__label-wrap {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    min-width: 0;
  }

  &__thumb {
    width: 2rem;
    height: 2rem;
    border-radius: calc(var(--radius) - 2px);
    object-fit: cover;
    flex-shrink: 0;
    background-color: var(--muted);
  }

  &__label {
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.4;
  }

  &__values {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.125rem;
    flex-shrink: 0;
  }

  &__value {
    font-size: 0.875rem;
    font-weight: 600;
  }

  &__meta {
    white-space: nowrap;
  }

  &__track {
    height: 0.5rem;
    border-radius: 999px;
    background-color: var(--muted);
    overflow: hidden;
  }

  &__bar {
    height: 100%;
    border-radius: 999px;
    background-color: var(--primary);
    min-width: 0;
    transition: width 0.2s ease;
  }

  &__empty {
    padding: 2rem 0;
    text-align: center;
  }
}
</style>

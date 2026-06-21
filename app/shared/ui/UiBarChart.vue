<script setup lang="ts">
export interface BarChartItem {
  label: string
  value: number
  title?: string
}

const props = withDefaults(defineProps<{
  items: BarChartItem[]
  height?: number
  barColor?: string
  formatValue?: (value: number) => string
}>(), {
  height: 220,
  barColor: 'var(--primary)',
})

const padding = { top: 12, right: 8, bottom: 36, left: 8 }
const chartWidth = 640

const maxValue = computed(() => {
  const max = Math.max(...props.items.map((item) => item.value), 0)
  return max > 0 ? max : 1
})

const innerHeight = computed(() => props.height - padding.top - padding.bottom)
const barWidth = computed(() => {
  if (props.items.length === 0) return 0
  const available = chartWidth - padding.left - padding.right
  return available / props.items.length
})

function barHeight(value: number) {
  return (value / maxValue.value) * innerHeight.value
}

function barX(index: number) {
  return padding.left + index * barWidth.value + barWidth.value * 0.15
}

function actualBarWidth() {
  return barWidth.value * 0.7
}

function formatLabel(label: string) {
  const date = new Date(`${label}T12:00:00`)
  if (Number.isNaN(date.getTime())) return label

  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  })
}

function showLabel(index: number) {
  if (props.items.length <= 10) return true

  const step = Math.ceil(props.items.length / 8)
  return index % step === 0 || index === props.items.length - 1
}

function displayValue(value: number) {
  return props.formatValue ? props.formatValue(value) : String(value)
}
</script>

<template>
  <div class="ui-bar-chart">
    <svg
      v-if="items.length"
      :viewBox="`0 0 ${chartWidth} ${height}`"
      class="ui-bar-chart__svg"
      role="img"
      aria-label="Столбчатая диаграмма"
    >
      <line
        :x1="padding.left"
        :y1="height - padding.bottom"
        :x2="chartWidth - padding.right"
        :y2="height - padding.bottom"
        class="ui-bar-chart__axis"
      />

      <g v-for="(item, index) in items" :key="`${item.label}-${index}`">
        <rect
          :x="barX(index)"
          :y="height - padding.bottom - barHeight(item.value)"
          :width="actualBarWidth()"
          :height="barHeight(item.value) || 0"
          :fill="barColor"
          rx="4"
          class="ui-bar-chart__bar"
        >
          <title>{{ item.title ?? `${item.label}: ${displayValue(item.value)}` }}</title>
        </rect>

        <text
          v-if="showLabel(index)"
          :x="barX(index) + actualBarWidth() / 2"
          :y="height - padding.bottom + 16"
          text-anchor="middle"
          class="ui-bar-chart__label"
        >
          {{ formatLabel(item.label) }}
        </text>

        <text
          v-if="item.value > 0 && items.length <= 14"
          :x="barX(index) + actualBarWidth() / 2"
          :y="height - padding.bottom - barHeight(item.value) - 6"
          text-anchor="middle"
          class="ui-bar-chart__value"
        >
          {{ displayValue(item.value) }}
        </text>
      </g>
    </svg>

    <p v-else class="ui-bar-chart__empty text-muted text-sm">
      Нет данных для отображения
    </p>
  </div>
</template>

<style scoped lang="scss">
.ui-bar-chart {
  width: 100%;
  overflow-x: auto;

  &__svg {
    width: 100%;
    min-width: 320px;
    height: auto;
    display: block;
  }

  &__axis {
    stroke: var(--border);
    stroke-width: 1;
  }

  &__bar {
    transition: opacity 0.15s;

    &:hover {
      opacity: 0.85;
    }
  }

  &__label {
    fill: var(--muted-foreground);
    font-size: 11px;
  }

  &__value {
    fill: var(--foreground);
    font-size: 11px;
    font-weight: 600;
  }

  &__empty {
    padding: 2rem 0;
    text-align: center;
  }
}
</style>

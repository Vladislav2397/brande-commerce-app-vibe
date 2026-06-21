<script setup lang="ts">
import type { PaginationMeta } from '@shared/types'
import UiButton from '@shared/ui/UiButton.vue'

const props = defineProps<{
  pagination: PaginationMeta
}>()

const emit = defineEmits<{
  prev: []
  next: []
}>()

const currentPage = computed(() => Math.floor(props.pagination.offset / props.pagination.limit) + 1)
const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.pagination.total / props.pagination.limit)),
)

const rangeLabel = computed(() => {
  if (props.pagination.total === 0) return '0 из 0'

  const from = props.pagination.offset + 1
  const to = Math.min(props.pagination.offset + props.pagination.limit, props.pagination.total)

  return `${from}–${to} из ${props.pagination.total}`
})

const canGoPrev = computed(() => props.pagination.offset > 0)
const canGoNext = computed(() => props.pagination.offset + props.pagination.limit < props.pagination.total)
</script>

<template>
  <div class="ui-pagination">
    <span class="ui-pagination__info text-muted text-sm">
      {{ rangeLabel }}
    </span>
    <div class="ui-pagination__controls">
      <UiButton
        variant="outline"
        size="sm"
        :disabled="!canGoPrev"
        @click="emit('prev')"
      >
        Назад
      </UiButton>
      <span class="ui-pagination__page text-sm">
        {{ currentPage }} / {{ totalPages }}
      </span>
      <UiButton
        variant="outline"
        size="sm"
        :disabled="!canGoNext"
        @click="emit('next')"
      >
        Вперёд
      </UiButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.ui-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  flex-wrap: wrap;

  &__controls {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  &__page {
    min-width: 4rem;
    text-align: center;
    color: var(--muted-foreground);
  }
}
</style>

<script setup lang="ts">
import type { Category } from '@shared/types'
import { buildCategoryTree, flattenCategoryTree } from '@entities/category/lib/categoryTree'

const props = defineProps<{
  categories: Category[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const flatCategories = computed(() =>
  flattenCategoryTree(buildCategoryTree(props.categories)),
)

function select(slug: string) {
  if (slug === props.modelValue) return
  emit('update:modelValue', slug)
}
</script>

<template>
  <div class="category-filter">
    <p class="category-filter__label text-sm text-muted">
      Категория
    </p>
    <div class="category-filter__list">
      <button
        type="button"
        class="category-filter__item"
        :class="{ 'category-filter__item--active': !modelValue }"
        @click="select('')"
      >
        Все
      </button>
      <button
        v-for="category in flatCategories"
        :key="category.id"
        type="button"
        class="category-filter__item"
        :class="{ 'category-filter__item--active': modelValue === category.slug }"
        @click="select(category.slug)"
      >
        <span v-if="category.depth" class="category-filter__prefix">—</span>
        {{ category.name }}
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.category-filter {
  width: 100%;

  &__label {
    margin-bottom: 0.5rem;
    font-weight: 500;
  }

  &__list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  &__item {
    display: inline-flex;
    align-items: center;
    padding: 0.375rem 0.875rem;
    border: 1px solid var(--border);
    border-radius: 9999px;
    background-color: var(--background);
    color: var(--muted-foreground);
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.25;
    cursor: pointer;
    transition: background-color 0.15s, border-color 0.15s, color 0.15s;

    &:hover {
      border-color: var(--ring);
      color: var(--foreground);
    }

    &--active {
      border-color: var(--primary);
      background-color: var(--primary);
      color: var(--primary-foreground);
    }
  }

  &__prefix {
    margin-right: 0.25rem;
    opacity: 0.7;
  }
}
</style>

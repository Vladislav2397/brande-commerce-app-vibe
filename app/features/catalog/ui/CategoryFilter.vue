<script setup lang="ts">
import type { Category } from '@shared/types'
import UiSelect from '@shared/ui/UiSelect.vue'

const props = defineProps<{
  categories: Category[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onChange(value: string) {
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="category-filter">
    <UiSelect
      id="category-filter"
      :model-value="modelValue"
      @update:model-value="onChange"
    >
      <option value="">
        Все категории
      </option>
      <option
        v-for="category in categories"
        :key="category.id"
        :value="category.slug"
      >
        {{ category.name }}
      </option>
    </UiSelect>
  </div>
</template>

<style scoped lang="scss">
.category-filter {
  max-width: 240px;
}
</style>

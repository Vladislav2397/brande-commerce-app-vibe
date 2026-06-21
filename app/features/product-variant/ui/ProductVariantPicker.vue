<script setup lang="ts">
import type { Product, ProductVariant } from '@shared/types'
import { findMatchingVariant } from '@features/cart/model/useCart'
import UiButton from '@shared/ui/UiButton.vue'

const props = defineProps<{
  product: Product
  modelValue: ProductVariant | null
}>()

const emit = defineEmits<{
  'update:modelValue': [variant: ProductVariant | null]
}>()

const selectedValues = ref<string[]>([])

watch(
  () => props.product,
  (product) => {
    if (!product.options?.length || !product.variants?.length) {
      selectedValues.value = []
      emit('update:modelValue', null)
      return
    }

    const defaultVariant = product.variants.find((v) => v.is_default) ?? product.variants[0]
    selectedValues.value = [...(defaultVariant?.option_values ?? [])]
    emit('update:modelValue', defaultVariant ?? null)
  },
  { immediate: true },
)

function selectOption(optionIndex: number, value: string) {
  const next = [...selectedValues.value]
  next[optionIndex] = value
  selectedValues.value = next

  const variant = findMatchingVariant(props.product.variants ?? [], next)
  emit('update:modelValue', variant ?? null)
}

function isSelected(optionIndex: number, value: string) {
  return selectedValues.value[optionIndex] === value
}
</script>

<template>
  <div v-if="product.options?.length" class="variant-picker">
    <div
      v-for="(option, optionIndex) in product.options"
      :key="option.id"
      class="variant-picker__group"
    >
      <p class="variant-picker__label">
        {{ option.name }}
      </p>
      <div class="variant-picker__options">
        <UiButton
          v-for="value in option.values"
          :key="value.id"
          type="button"
          size="sm"
          :variant="isSelected(optionIndex, value.value) ? 'default' : 'outline'"
          @click="selectOption(optionIndex, value.value)"
        >
          {{ value.value }}
        </UiButton>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.variant-picker {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1rem;

  &__label {
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  &__options {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
}
</style>

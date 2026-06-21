<script setup lang="ts">
import type { ProductOptionInput, ProductVariantInput } from '@shared/types'
import UiButton from '@shared/ui/UiButton.vue'
import UiInput from '@shared/ui/UiInput.vue'
import UiLabel from '@shared/ui/UiLabel.vue'

const props = defineProps<{
  modelValue: {
    options: ProductOptionInput[]
    variants: ProductVariantInput[]
  }
}>()

const emit = defineEmits<{
  'update:modelValue': [value: { options: ProductOptionInput[]; variants: ProductVariantInput[] }]
}>()

const enabled = ref(props.modelValue.options.length > 0)

watch(
  () => props.modelValue,
  (value) => {
    enabled.value = value.options.length > 0
  },
)

function emitUpdate(options: ProductOptionInput[], variants: ProductVariantInput[]) {
  emit('update:modelValue', { options, variants })
}

function toggleEnabled() {
  enabled.value = !enabled.value

  if (!enabled.value) {
    emitUpdate([], [])
    return
  }

  if (props.modelValue.options.length === 0) {
    emitUpdate(
      [{ name: 'Размер', values: ['S', 'M', 'L'] }],
      [
        { optionValues: ['S'], price: 0, stock: 0, is_default: false },
        { optionValues: ['M'], price: 0, stock: 0, is_default: true },
        { optionValues: ['L'], price: 0, stock: 0, is_default: false },
      ],
    )
  }
}

function addOption() {
  const options = [...props.modelValue.options, { name: '', values: [''] }]
  emitUpdate(options, props.modelValue.variants)
}

function removeOption(index: number) {
  const options = props.modelValue.options.filter((_, i) => i !== index)
  const variants = props.modelValue.variants.filter((variant) => variant.optionValues.length === options.length)
  emitUpdate(options, variants)
}

function updateOptionName(index: number, name: string) {
  const options = props.modelValue.options.map((option, i) =>
    i === index ? { ...option, name } : option,
  )
  emitUpdate(options, props.modelValue.variants)
}

function updateOptionValues(index: number, raw: string) {
  const values = raw.split(',').map((v) => v.trim()).filter(Boolean)
  const options = props.modelValue.options.map((option, i) =>
    i === index ? { ...option, values: values.length ? values : [''] } : option,
  )

  const variants = rebuildVariants(options, props.modelValue.variants)
  emitUpdate(options, variants)
}

function rebuildVariants(options: ProductOptionInput[], existing: ProductVariantInput[]): ProductVariantInput[] {
  if (options.length === 0 || options.some((o) => o.values.length === 0 || !o.name.trim())) {
    return []
  }

  const combinations = cartesian(options.map((o) => o.values))
  const existingMap = new Map(existing.map((v) => [v.optionValues.join('|'), v]))

  return combinations.map((combo, index) => {
    const key = combo.join('|')
    const prev = existingMap.get(key)

    return {
      optionValues: combo,
      price: prev?.price ?? 0,
      stock: prev?.stock ?? 0,
      sku: prev?.sku,
      is_default: prev?.is_default ?? index === 0,
    }
  })
}

function cartesian(arrays: string[][]): string[][] {
  return arrays.reduce<string[][]>(
    (acc, curr) => acc.flatMap((a) => curr.map((c) => [...a, c])),
    [[]],
  )
}

function updateVariant(index: number, field: keyof ProductVariantInput, value: string | boolean) {
  const variants = props.modelValue.variants.map((variant, i) => {
    if (i !== index) return variant

    if (field === 'price' || field === 'stock') {
      return { ...variant, [field]: Number(value) || 0 }
    }

    if (field === 'is_default') {
      return { ...variant, is_default: value === true }
    }

    return { ...variant, [field]: value }
  }).map((variant, i) => ({
    ...variant,
    is_default: i === index && field === 'is_default' && value === true
      ? true
      : field === 'is_default' && value === true
        ? false
        : variant.is_default,
  }))

  emitUpdate(props.modelValue.options, variants)
}
</script>

<template>
  <div class="variants-editor">
    <div class="variants-editor__toggle">
      <UiLabel html-for="variants-enabled">Вариации товара</UiLabel>
      <UiButton type="button" variant="outline" size="sm" @click="toggleEnabled">
        {{ enabled ? 'Отключить вариации' : 'Включить вариации' }}
      </UiButton>
    </div>

    <template v-if="enabled">
      <div
        v-for="(option, index) in modelValue.options"
        :key="index"
        class="variants-editor__option"
      >
        <div class="form-group">
          <UiLabel :html-for="`option-name-${index}`">Название опции</UiLabel>
          <UiInput
            :id="`option-name-${index}`"
            :model-value="option.name"
            placeholder="Размер, Память, Цвет..."
            @update:model-value="updateOptionName(index, $event)"
          />
        </div>
        <div class="form-group">
          <UiLabel :html-for="`option-values-${index}`">Значения (через запятую)</UiLabel>
          <UiInput
            :id="`option-values-${index}`"
            :model-value="option.values.join(', ')"
            placeholder="S, M, L"
            @update:model-value="updateOptionValues(index, $event)"
          />
        </div>
        <UiButton
          v-if="modelValue.options.length > 1"
          type="button"
          variant="ghost"
          size="sm"
          @click="removeOption(index)"
        >
          Удалить опцию
        </UiButton>
      </div>

      <UiButton type="button" variant="outline" size="sm" @click="addOption">
        Добавить опцию
      </UiButton>

      <div v-if="modelValue.variants.length" class="variants-editor__variants">
        <h4 class="variants-editor__variants-title">
          Варианты
        </h4>
        <div
          v-for="(variant, index) in modelValue.variants"
          :key="variant.optionValues.join('|')"
          class="variants-editor__variant"
        >
          <p class="variants-editor__variant-label">
            {{ variant.optionValues.join(' / ') }}
          </p>
          <div class="variants-editor__variant-fields">
            <div class="form-group">
              <UiLabel :html-for="`variant-price-${index}`">Цена</UiLabel>
              <UiInput
                :id="`variant-price-${index}`"
                type="number"
                min="0"
                step="0.01"
                :model-value="variant.price.toString()"
                @update:model-value="updateVariant(index, 'price', $event)"
              />
            </div>
            <div class="form-group">
              <UiLabel :html-for="`variant-stock-${index}`">Остаток</UiLabel>
              <UiInput
                :id="`variant-stock-${index}`"
                type="number"
                min="0"
                :model-value="variant.stock.toString()"
                @update:model-value="updateVariant(index, 'stock', $event)"
              />
            </div>
            <div class="form-group">
              <UiLabel :html-for="`variant-sku-${index}`">SKU</UiLabel>
              <UiInput
                :id="`variant-sku-${index}`"
                :model-value="variant.sku ?? ''"
                @update:model-value="updateVariant(index, 'sku', $event)"
              />
            </div>
            <label class="variants-editor__default">
              <input
                type="radio"
                name="default-variant"
                :checked="variant.is_default"
                @change="updateVariant(index, 'is_default', true)"
              >
              По умолчанию
            </label>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.variants-editor {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background-color: var(--muted);

  &__toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  &__option {
    padding-top: 0.5rem;
    border-top: 1px solid var(--border);
  }

  &__variants-title {
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  &__variant {
    padding: 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background-color: var(--background);
    margin-bottom: 0.75rem;
  }

  &__variant-label {
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  &__variant-fields {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 0.75rem;
    align-items: end;
  }

  &__default {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.875rem;
    cursor: pointer;
  }
}
</style>

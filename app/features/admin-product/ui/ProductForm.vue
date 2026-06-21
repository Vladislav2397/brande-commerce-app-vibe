<script setup lang="ts">
import type { Product, ProductFormData, ProductOptionInput, ProductVariantInput } from '@shared/types'
import { createProduct, updateProduct } from '@shared/api'
import ProductVariantsEditor from '@features/admin-product/ui/ProductVariantsEditor.vue'
import UiButton from '@shared/ui/UiButton.vue'
import UiInput from '@shared/ui/UiInput.vue'
import UiLabel from '@shared/ui/UiLabel.vue'
import UiTextarea from '@shared/ui/UiTextarea.vue'
import UiCard from '@shared/ui/UiCard.vue'
import UiSelect from '@shared/ui/UiSelect.vue'

const props = defineProps<{
  product?: Product
}>()

const emit = defineEmits<{
  success: []
  cancel: []
}>()

const isEdit = computed(() => !!props.product)

const { data: categoriesData } = await useFetch('/api/categories')

const name = ref(props.product?.name || '')
const description = ref(props.product?.description || '')
const price = ref(props.product?.price?.toString() || '')
const imageUrl = ref(props.product?.image_url || '')
const stock = ref(props.product?.stock?.toString() || '0')
const categoryId = ref(props.product?.category_id?.toString() || '')
const error = ref('')
const loading = ref(false)
const previewError = ref(false)

const variantsConfig = ref<{ options: ProductOptionInput[]; variants: ProductVariantInput[] }>({
  options: props.product?.options?.map((option) => ({
    name: option.name,
    values: option.values.map((v) => v.value),
  })) ?? [],
  variants: props.product?.variants?.map((variant) => ({
    optionValues: variant.option_values,
    price: variant.price,
    stock: variant.stock,
    sku: variant.sku,
    is_default: variant.is_default,
  })) ?? [],
})

const hasVariants = computed(() => variantsConfig.value.options.length > 0)

watch(imageUrl, () => {
  previewError.value = false
})

async function onSubmit() {
  error.value = ''
  loading.value = true

  const data: ProductFormData = {
    name: name.value,
    description: description.value,
    price: Number(price.value),
    image_url: imageUrl.value,
    stock: Number(stock.value),
    category_id: categoryId.value ? Number(categoryId.value) : null,
  }

  if (hasVariants.value) {
    data.options = variantsConfig.value.options
    data.variants = variantsConfig.value.variants
  } else {
    data.options = []
    data.variants = []
  }

  try {
    if (isEdit.value && props.product) {
      await updateProduct(props.product.id, data)
    } else {
      await createProduct(data)
    }
    emit('success')
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Ошибка сохранения товара'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard>
    <template #header>
      <h3>{{ isEdit ? 'Редактирование товара' : 'Новый товар' }}</h3>
    </template>

    <div v-if="error" class="alert alert--error">
      {{ error }}
    </div>

    <form class="product-form" @submit.prevent="onSubmit">
      <div class="form-group">
        <UiLabel html-for="product-name">Название</UiLabel>
        <UiInput id="product-name" v-model="name" required />
      </div>

      <div class="form-group">
        <UiLabel html-for="product-description">Описание</UiLabel>
        <UiTextarea id="product-description" v-model="description" />
      </div>

      <div class="form-group">
        <UiLabel html-for="product-category">Категория</UiLabel>
        <UiSelect id="product-category" v-model="categoryId">
          <option value="">
            Без категории
          </option>
          <option
            v-for="category in categoriesData?.categories ?? []"
            :key="category.id"
            :value="category.id.toString()"
          >
            {{ category.name }}
          </option>
        </UiSelect>
      </div>

      <div class="form-group">
        <UiLabel html-for="product-price">
          {{ hasVariants ? 'Базовая цена (для справки)' : 'Цена (₽)' }}
        </UiLabel>
        <UiInput id="product-price" v-model="price" type="number" min="0" step="0.01" required />
      </div>

      <div class="form-group">
        <UiLabel html-for="product-image">URL изображения</UiLabel>
        <UiInput id="product-image" v-model="imageUrl" type="url" placeholder="https://..." />
        <div v-if="imageUrl.trim()" class="product-form__preview">
          <img
            v-show="!previewError"
            :src="imageUrl.trim()"
            alt="Превью изображения"
            class="product-form__preview-image"
            @error="previewError = true"
            @load="previewError = false"
          >
          <p v-if="previewError" class="product-form__preview-error text-destructive text-sm">
            Не удалось загрузить изображение по указанному URL
          </p>
        </div>
      </div>

      <div v-if="!hasVariants" class="form-group">
        <UiLabel html-for="product-stock">Остаток на складе</UiLabel>
        <UiInput id="product-stock" v-model="stock" type="number" min="0" required />
      </div>

      <ProductVariantsEditor v-model="variantsConfig" />

      <div class="form-actions">
        <UiButton type="submit" :loading="loading">
          {{ isEdit ? 'Сохранить' : 'Создать' }}
        </UiButton>
        <UiButton type="button" variant="outline" @click="emit('cancel')">
          Отмена
        </UiButton>
      </div>
    </form>
  </UiCard>
</template>

<style scoped lang="scss">
.product-form {
  &__preview {
    margin-top: 0.75rem;
  }

  &__preview-image {
    display: block;
    width: 100%;
    max-width: 280px;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background-color: var(--muted);
  }

  &__preview-error {
    margin: 0;
    padding: 0.75rem;
    border-radius: var(--radius);
    border: 1px dashed var(--border);
    background-color: var(--muted);
  }
}
</style>

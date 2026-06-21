<script setup lang="ts">
import type { Product } from '@shared/types'
import { createProduct, updateProduct } from '@shared/api'
import UiButton from '@shared/ui/UiButton.vue'
import UiInput from '@shared/ui/UiInput.vue'
import UiLabel from '@shared/ui/UiLabel.vue'
import UiTextarea from '@shared/ui/UiTextarea.vue'
import UiCard from '@shared/ui/UiCard.vue'

const props = defineProps<{
  product?: Product
}>()

const emit = defineEmits<{
  success: []
  cancel: []
}>()

const isEdit = computed(() => !!props.product)

const name = ref(props.product?.name || '')
const description = ref(props.product?.description || '')
const price = ref(props.product?.price?.toString() || '')
const imageUrl = ref(props.product?.image_url || '')
const stock = ref(props.product?.stock?.toString() || '0')
const error = ref('')
const loading = ref(false)

async function onSubmit() {
  error.value = ''
  loading.value = true

  const data = {
    name: name.value,
    description: description.value,
    price: Number(price.value),
    image_url: imageUrl.value,
    stock: Number(stock.value),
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

    <form @submit.prevent="onSubmit">
      <div class="form-group">
        <UiLabel html-for="product-name">Название</UiLabel>
        <UiInput id="product-name" v-model="name" required />
      </div>

      <div class="form-group">
        <UiLabel html-for="product-description">Описание</UiLabel>
        <UiTextarea id="product-description" v-model="description" />
      </div>

      <div class="form-group">
        <UiLabel html-for="product-price">Цена (₽)</UiLabel>
        <UiInput id="product-price" v-model="price" type="number" min="0" step="0.01" required />
      </div>

      <div class="form-group">
        <UiLabel html-for="product-image">URL изображения</UiLabel>
        <UiInput id="product-image" v-model="imageUrl" type="url" placeholder="https://..." />
      </div>

      <div class="form-group">
        <UiLabel html-for="product-stock">Остаток на складе</UiLabel>
        <UiInput id="product-stock" v-model="stock" type="number" min="0" required />
      </div>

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

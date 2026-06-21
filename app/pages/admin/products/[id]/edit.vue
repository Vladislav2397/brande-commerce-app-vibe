<script setup lang="ts">
import ProductForm from '@features/admin-product/ui/ProductForm.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const route = useRoute()
const router = useRouter()
const productId = computed(() => Number(route.params.id))

const { data, pending, error } = await useFetch(`/api/products/${productId.value}`)
usePageTitle(computed(() =>
  data.value?.product ? `Редактирование: ${data.value.product.name}` : 'Редактирование товара',
))

function onSuccess() {
  router.push('/admin/products')
}

function onCancel() {
  router.push('/admin/products')
}
</script>

<template>
  <div class="admin-form-page">
    <h1 class="page-title">
      Редактирование товара
    </h1>

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Товар не найден
    </div>

    <ProductForm
      v-else-if="data?.product"
      :product="data.product"
      @success="onSuccess"
      @cancel="onCancel"
    />
  </div>
</template>

<style scoped lang="scss">
.admin-form-page {
  max-width: 800px;
}
</style>

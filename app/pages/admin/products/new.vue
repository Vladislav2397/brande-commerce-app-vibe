<script setup lang="ts">
import ProductForm from '@features/admin-product/ui/ProductForm.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

usePageTitle('Новый товар')

const router = useRouter()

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
      Новый товар
    </h1>
    <ProductForm @success="onSuccess" @cancel="onCancel" />
  </div>
</template>

<style scoped lang="scss">
.admin-form-page {
  max-width: 800px;
}
</style>

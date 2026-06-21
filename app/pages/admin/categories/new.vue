<script setup lang="ts">
import CategoryForm from '@features/admin-category/ui/CategoryForm.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

usePageTitle('Новая категория')

const router = useRouter()

function onSuccess() {
  router.push('/admin/categories')
}

function onCancel() {
  router.push('/admin/categories')
}
</script>

<template>
  <div class="admin-form-page">
    <h1 class="page-title">
      Новая категория
    </h1>
    <CategoryForm @success="onSuccess" @cancel="onCancel" />
  </div>
</template>

<style scoped lang="scss">
.admin-form-page {
  max-width: 560px;
}
</style>

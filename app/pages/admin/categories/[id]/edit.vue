<script setup lang="ts">
import CategoryForm from '@features/admin-category/ui/CategoryForm.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const route = useRoute()
const router = useRouter()
const categoryId = computed(() => Number(route.params.id))

const { data, pending, error } = await useFetch(`/api/admin/categories/${categoryId.value}`)
usePageTitle(computed(() =>
  data.value?.category ? `Редактирование: ${data.value.category.name}` : 'Редактирование категории',
))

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
      Редактирование категории
    </h1>

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Категория не найдена
    </div>

    <CategoryForm
      v-else-if="data?.category"
      :category="data.category"
      @success="onSuccess"
      @cancel="onCancel"
    />
  </div>
</template>

<style scoped lang="scss">
.admin-form-page {
  max-width: 560px;
}
</style>

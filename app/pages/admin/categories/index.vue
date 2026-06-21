<script setup lang="ts">
import { deleteCategory } from '@shared/api'
import { buildCategoryTree } from '@features/admin-category/lib/buildCategoryTree'
import CategoryTree from '@features/admin-category/ui/CategoryTree.vue'
import UiButton from '@shared/ui/UiButton.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

usePageTitle('Категории')

const { data, pending, error, refresh } = await useFetch('/api/admin/categories')

const tree = computed(() => buildCategoryTree(data.value?.categories ?? []))

async function handleDelete(id: number, name: string) {
  if (!confirm(`Удалить категорию "${name}"? Товары останутся без категории.`)) {
    return
  }

  try {
    await deleteCategory(id)
    await refresh()
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    alert(err.data?.message || 'Ошибка удаления категории')
  }
}
</script>

<template>
  <div>
    <div class="admin-header">
      <h1>Категории</h1>
      <NuxtLink to="/admin/categories/new">
        <UiButton>Добавить категорию</UiButton>
      </NuxtLink>
    </div>

    <p class="categories-page__hint text-muted text-sm">
      Перетащите категорию на другую, чтобы сделать её дочерней, или в верхнюю зону — чтобы сделать корневой.
    </p>

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Не удалось загрузить категории
    </div>

    <CategoryTree
      v-else-if="data?.categories?.length"
      :nodes="tree"
      :categories="data.categories"
      @refresh="refresh()"
      @delete="handleDelete"
    />

    <div v-else class="empty-state">
      Категории не найдены
    </div>
  </div>
</template>

<style scoped lang="scss">
.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.categories-page__hint {
  margin-bottom: 1.5rem;
}
</style>

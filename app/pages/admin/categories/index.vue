<script setup lang="ts">
import { deleteCategory } from '@shared/api'
import UiButton from '@shared/ui/UiButton.vue'
import UiTable from '@shared/ui/UiTable.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

usePageTitle('Категории')

const { data, pending, error, refresh } = await useFetch('/api/admin/categories')

function getParentName(parentId: number | null) {
  if (!parentId || !data.value?.categories) {
    return '—'
  }

  return data.value.categories.find((category) => category.id === parentId)?.name ?? '—'
}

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

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Не удалось загрузить категории
    </div>

    <UiTable v-else-if="data?.categories?.length">
      <template #head>
        <tr>
          <th>Название</th>
          <th>Slug</th>
          <th>Родитель</th>
          <th>Товаров</th>
          <th>Действия</th>
        </tr>
      </template>
      <tr v-for="category in data.categories" :key="category.id">
        <td>{{ category.name }}</td>
        <td class="categories-table__slug">
          {{ category.slug }}
        </td>
        <td>{{ getParentName(category.parent_id) }}</td>
        <td>{{ category.products_count ?? 0 }}</td>
        <td class="admin-actions">
          <NuxtLink :to="`/admin/categories/${category.id}/edit`">
            <UiButton variant="outline" size="sm">
              Изменить
            </UiButton>
          </NuxtLink>
          <UiButton
            variant="destructive"
            size="sm"
            @click="handleDelete(category.id, category.name)"
          >
            Удалить
          </UiButton>
        </td>
      </tr>
    </UiTable>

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
  margin-bottom: 2rem;
}

.admin-actions {
  display: flex;
  gap: 0.5rem;
}

.categories-table__slug {
  font-family: ui-monospace, monospace;
  font-size: 0.875rem;
}
</style>

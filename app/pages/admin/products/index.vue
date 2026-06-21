<script setup lang="ts">
import { formatPrice } from '@shared/lib/formatPrice'
import { deleteProduct } from '@shared/api'
import ProductExcelPanel from '@features/admin-product/ui/ProductExcelPanel.vue'
import { useOffsetPagination } from '@shared/lib/useOffsetPagination'
import UiButton from '@shared/ui/UiButton.vue'
import UiTable from '@shared/ui/UiTable.vue'
import UiPagination from '@shared/ui/UiPagination.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

usePageTitle('Товары')

const PAGE_SIZE = 10
const { query, goPrev, goNext } = useOffsetPagination(PAGE_SIZE)

const { data, pending, refresh } = await useFetch('/api/products', {
  query,
})

async function handleDelete(id: number, name: string) {
  if (!confirm(`Удалить товар "${name}"?`)) return

  try {
    await deleteProduct(id)
    await refresh()
  } catch {
    alert('Ошибка удаления товара')
  }
}
</script>

<template>
  <div>
    <div class="admin-header">
      <h1>Товары</h1>
      <NuxtLink to="/admin/products/new">
        <UiButton>Добавить товар</UiButton>
      </NuxtLink>
    </div>

    <ProductExcelPanel @imported="refresh" />

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <UiTable v-else-if="data?.products?.length">
      <template #head>
        <tr>
          <th>Название</th>
          <th>Категория</th>
          <th>Цена</th>
          <th>Остаток</th>
          <th>Действия</th>
        </tr>
      </template>
      <tr v-for="product in data.products" :key="product.id">
        <td>{{ product.name }}</td>
        <td>{{ product.category?.name ?? '—' }}</td>
        <td>{{ product.has_variants ? `от ${formatPrice(product.price)}` : formatPrice(product.price) }}</td>
        <td>{{ product.stock }}</td>
        <td class="admin-actions">
          <NuxtLink :to="`/admin/products/${product.id}/edit`">
            <UiButton variant="outline" size="sm">
              Изменить
            </UiButton>
          </NuxtLink>
          <UiButton
            variant="destructive"
            size="sm"
            @click="handleDelete(product.id, product.name)"
          >
            Удалить
          </UiButton>
        </td>
      </tr>
      <template v-if="data.pagination" #footer>
        <UiPagination
          :pagination="data.pagination"
          @prev="goPrev(data.pagination.total)"
          @next="goNext(data.pagination.total)"
        />
      </template>
    </UiTable>

    <div v-else class="empty-state">
      Товары не найдены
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
</style>

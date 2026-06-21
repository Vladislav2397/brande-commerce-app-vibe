<script setup lang="ts">
import type { ProductImportResult } from '@shared/types'
import { exportAdminProducts, importAdminProducts } from '@shared/api'
import UiButton from '@shared/ui/UiButton.vue'

const emit = defineEmits<{
  imported: []
}>()

const fileInputRef = ref<HTMLInputElement | null>(null)
const exporting = ref(false)
const importing = ref(false)
const error = ref('')
const result = ref<ProductImportResult | null>(null)

async function handleExport() {
  error.value = ''
  exporting.value = true

  try {
    await exportAdminProducts(false)
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Не удалось экспортировать товары'
  } finally {
    exporting.value = false
  }
}

async function handleTemplateDownload() {
  error.value = ''
  exporting.value = true

  try {
    await exportAdminProducts(true)
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Не удалось скачать шаблон'
  } finally {
    exporting.value = false
  }
}

function openFilePicker() {
  error.value = ''
  result.value = null
  fileInputRef.value?.click()
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  importing.value = true
  error.value = ''
  result.value = null

  try {
    result.value = await importAdminProducts(file)
    emit('imported')
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Не удалось импортировать товары'
  } finally {
    importing.value = false
    input.value = ''
  }
}
</script>

<template>
  <div class="product-excel-panel">
    <div class="product-excel-panel__actions">
      <UiButton variant="outline" :loading="exporting" @click="handleExport">
        Экспорт в Excel
      </UiButton>
      <UiButton variant="outline" :loading="exporting" @click="handleTemplateDownload">
        Скачать шаблон
      </UiButton>
      <UiButton :loading="importing" @click="openFilePicker">
        Импорт из Excel
      </UiButton>
      <input
        ref="fileInputRef"
        type="file"
        accept=".xlsx,.xls"
        class="product-excel-panel__file-input"
        @change="onFileSelected"
      >
    </div>

    <p class="product-excel-panel__hint text-muted text-sm">
      Импорт создаёт и обновляет простые товары. Товары с вариантами обновляются частично (без цены и остатка).
    </p>

    <div v-if="error" class="alert alert--error">
      {{ error }}
    </div>

    <div v-if="result" class="product-excel-panel__result">
      <p>
        Создано: {{ result.created }},
        обновлено: {{ result.updated }},
        пропущено: {{ result.skipped }}
      </p>
      <ul v-if="result.errors.length" class="product-excel-panel__errors">
        <li v-for="item in result.errors" :key="`${item.row}-${item.message}`">
          Строка {{ item.row }}: {{ item.message }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped lang="scss">
.product-excel-panel {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background-color: var(--muted);

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  &__file-input {
    display: none;
  }

  &__hint {
    margin-top: 0.75rem;
  }

  &__result {
    margin-top: 1rem;
    font-size: 0.875rem;
  }

  &__errors {
    margin-top: 0.5rem;
    padding-left: 1.25rem;
    color: var(--destructive);
  }
}
</style>

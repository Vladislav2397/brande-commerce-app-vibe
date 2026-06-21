<script setup lang="ts">
import type { Category, CategoryFormData } from '@shared/types'
import { createCategory, updateCategory } from '@shared/api'
import UiButton from '@shared/ui/UiButton.vue'
import UiInput from '@shared/ui/UiInput.vue'
import UiLabel from '@shared/ui/UiLabel.vue'
import UiSelect from '@shared/ui/UiSelect.vue'
import UiCard from '@shared/ui/UiCard.vue'

const props = defineProps<{
  category?: Category
}>()

const emit = defineEmits<{
  success: []
  cancel: []
}>()

const isEdit = computed(() => !!props.category)

const { data: categoriesData } = await useFetch('/api/admin/categories')

const name = ref(props.category?.name || '')
const slug = ref(props.category?.slug || '')
const parentId = ref(props.category?.parent_id?.toString() || '')
const error = ref('')
const loading = ref(false)
const slugTouched = ref(!!props.category?.slug)

const parentOptions = computed(() =>
  (categoriesData.value?.categories ?? []).filter((item) => item.id !== props.category?.id),
)

watch(name, (value) => {
  if (!slugTouched.value && !isEdit.value) {
    slug.value = value
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
  }
})

function onSlugInput(value: string) {
  slugTouched.value = true
  slug.value = value
}

async function onSubmit() {
  error.value = ''
  loading.value = true

  const data: CategoryFormData = {
    name: name.value.trim(),
    slug: slug.value.trim() || undefined,
    parent_id: parentId.value ? Number(parentId.value) : null,
  }

  try {
    if (isEdit.value && props.category) {
      await updateCategory(props.category.id, data)
    } else {
      await createCategory(data)
    }
    emit('success')
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Ошибка сохранения категории'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard>
    <template #header>
      <h3>{{ isEdit ? 'Редактирование категории' : 'Новая категория' }}</h3>
    </template>

    <div v-if="error" class="alert alert--error">
      {{ error }}
    </div>

    <form class="category-form" @submit.prevent="onSubmit">
      <div class="form-group">
        <UiLabel html-for="category-name">Название</UiLabel>
        <UiInput id="category-name" v-model="name" required />
      </div>

      <div class="form-group">
        <UiLabel html-for="category-slug">Slug (URL)</UiLabel>
        <UiInput
          id="category-slug"
          :model-value="slug"
          placeholder="electronics"
          @update:model-value="onSlugInput"
        />
        <p class="category-form__hint text-muted text-sm">
          Используется в фильтре каталога. Если пусто — сгенерируется автоматически.
        </p>
      </div>

      <div class="form-group">
        <UiLabel html-for="category-parent">Родительская категория</UiLabel>
        <UiSelect id="category-parent" v-model="parentId">
          <option value="">
            Нет
          </option>
          <option
            v-for="item in parentOptions"
            :key="item.id"
            :value="item.id.toString()"
          >
            {{ item.name }}
          </option>
        </UiSelect>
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

<style scoped lang="scss">
.category-form {
  &__hint {
    margin-top: 0.375rem;
  }
}
</style>

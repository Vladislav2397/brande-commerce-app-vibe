<script setup lang="ts">
import type { Category } from '@shared/types'
import type { CategoryTreeNode as CategoryTreeNodeData } from '@features/admin-category/lib/buildCategoryTree'
import { canMoveCategoryToParent } from '@features/admin-category/lib/buildCategoryTree'
import { updateCategory } from '@shared/api'
import CategoryTreeNodeView from '@features/admin-category/ui/CategoryTreeNode.vue'

const props = defineProps<{
  nodes: CategoryTreeNodeData[]
  categories: Category[]
}>()

const emit = defineEmits<{
  refresh: []
  delete: [id: number, name: string]
}>()

const draggedId = ref<number | null>(null)
const dropTargetId = ref<number | 'root' | null>(null)
const moveError = ref('')
const moving = ref(false)

function onDragStart(categoryId: number) {
  draggedId.value = categoryId
  moveError.value = ''
}

function onDragEnd() {
  draggedId.value = null
  dropTargetId.value = null
}

function onDragEnter(targetId: number | 'root') {
  if (draggedId.value === null) return

  if (targetId === 'root') {
    dropTargetId.value = 'root'
    return
  }

  if (canMoveCategoryToParent(props.categories, draggedId.value, targetId)) {
    dropTargetId.value = targetId
  }
}

function onDragLeave(targetId: number | 'root') {
  if (dropTargetId.value === targetId) {
    dropTargetId.value = null
  }
}

async function onDrop(targetId: number | 'root') {
  const categoryId = draggedId.value
  draggedId.value = null
  dropTargetId.value = null

  if (categoryId === null) return

  const category = props.categories.find((item) => item.id === categoryId)
  if (!category) return

  const newParentId = targetId === 'root' ? null : targetId
  if (category.parent_id === newParentId) return

  if (!canMoveCategoryToParent(props.categories, categoryId, newParentId)) {
    moveError.value = 'Нельзя переместить категорию внутрь самой себя или её потомков'
    return
  }

  moveError.value = ''
  moving.value = true

  try {
    await updateCategory(categoryId, {
      name: category.name,
      slug: category.slug,
      parent_id: newParentId,
    })
    emit('refresh')
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    moveError.value = err.data?.message || 'Не удалось переместить категорию'
  } finally {
    moving.value = false
  }
}
</script>

<template>
  <div class="category-tree" :class="{ 'category-tree--moving': moving }">
    <div v-if="moveError" class="alert alert--error">
      {{ moveError }}
    </div>

    <div
      class="category-tree__root-zone"
      :class="{ 'category-tree__root-zone--active': dropTargetId === 'root' }"
      @dragover.prevent
      @dragenter.prevent="onDragEnter('root')"
      @dragleave="onDragLeave('root')"
      @drop.prevent="onDrop('root')"
    >
      Перетащите сюда, чтобы сделать категорию корневой
    </div>

    <ul v-if="nodes.length" class="category-tree__list">
      <CategoryTreeNodeView
        v-for="node in nodes"
        :key="node.id"
        :node="node"
        :categories="categories"
        :depth="0"
        :dragged-id="draggedId"
        :drop-target-id="dropTargetId"
        @drag-start="onDragStart"
        @drag-end="onDragEnd"
        @drag-enter="onDragEnter"
        @drag-leave="onDragLeave"
        @drop="onDrop"
        @delete="(id, name) => emit('delete', id, name)"
      />
    </ul>
  </div>
</template>

<style scoped lang="scss">
.category-tree {
  &--moving {
    opacity: 0.7;
    pointer-events: none;
  }

  &__root-zone {
    margin-bottom: 1rem;
    padding: 0.75rem 1rem;
    border: 1px dashed var(--border);
    border-radius: var(--radius);
    color: var(--muted-foreground);
    font-size: 0.875rem;
    transition: border-color 0.15s, background-color 0.15s, color 0.15s;

    &--active {
      border-color: var(--ring);
      background-color: color-mix(in srgb, var(--primary) 8%, transparent);
      color: var(--foreground);
    }
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
}
</style>

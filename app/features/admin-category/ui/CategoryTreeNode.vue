<script setup lang="ts">
import type { CategoryTreeNode as CategoryTreeNodeData } from '@features/admin-category/lib/buildCategoryTree'
import type { Category } from '@shared/types'
import { canMoveCategoryToParent } from '@features/admin-category/lib/buildCategoryTree'
import CategoryTreeNodeView from '@features/admin-category/ui/CategoryTreeNode.vue'
import UiButton from '@shared/ui/UiButton.vue'

const props = defineProps<{
  node: CategoryTreeNodeData
  categories: Category[]
  depth: number
  draggedId: number | null
  dropTargetId: number | 'root' | null
}>()

const emit = defineEmits<{
  'drag-start': [categoryId: number]
  'drag-end': []
  'drag-enter': [targetId: number | 'root']
  'drag-leave': [targetId: number | 'root']
  drop: [targetId: number | 'root']
  delete: [id: number, name: string]
}>()

const isDragging = computed(() => props.draggedId === props.node.id)
const isDropTarget = computed(() => props.dropTargetId === props.node.id)
const canDropHere = computed(() => {
  if (props.draggedId === null) return false
  return canMoveCategoryToParent(props.categories, props.draggedId, props.node.id)
})

function onDragStart(event: DragEvent) {
  event.dataTransfer?.setData('text/plain', String(props.node.id))
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
  }
  emit('drag-start', props.node.id)
}

function onDragEnd() {
  emit('drag-end')
}

function onDragOver(event: DragEvent) {
  if (!canDropHere.value) return
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
}

function onDragEnter() {
  if (!canDropHere.value) return
  emit('drag-enter', props.node.id)
}

function onDragLeave() {
  emit('drag-leave', props.node.id)
}

function onDrop() {
  if (!canDropHere.value) return
  emit('drop', props.node.id)
}
</script>

<template>
  <li class="category-tree-node">
    <div
      class="category-tree-node__row"
      :class="{
        'category-tree-node__row--dragging': isDragging,
        'category-tree-node__row--drop-target': isDropTarget && canDropHere,
      }"
      @dragover="onDragOver"
      @dragenter.prevent="onDragEnter"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
    >
      <span
        class="category-tree-node__handle"
        aria-hidden="true"
        draggable="true"
        @dragstart="onDragStart"
        @dragend="onDragEnd"
      >⠿</span>

      <div class="category-tree-node__info">
        <span class="category-tree-node__name">{{ node.name }}</span>
        <span class="category-tree-node__slug">{{ node.slug }}</span>
        <span class="category-tree-node__count text-muted text-sm">
          {{ node.products_count ?? 0 }} товаров
        </span>
      </div>

      <div class="category-tree-node__actions">
        <NuxtLink :to="`/admin/categories/${node.id}/edit`">
          <UiButton variant="outline" size="sm">
            Изменить
          </UiButton>
        </NuxtLink>
        <UiButton
          variant="destructive"
          size="sm"
          @click.stop="emit('delete', node.id, node.name)"
        >
          Удалить
        </UiButton>
      </div>
    </div>

    <ul v-if="node.children.length" class="category-tree-node__children">
      <CategoryTreeNodeView
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :categories="categories"
        :depth="depth + 1"
        :dragged-id="draggedId"
        :drop-target-id="dropTargetId"
        @drag-start="emit('drag-start', $event)"
        @drag-end="emit('drag-end')"
        @drag-enter="emit('drag-enter', $event)"
        @drag-leave="emit('drag-leave', $event)"
        @drop="emit('drop', $event)"
        @delete="(id, name) => emit('delete', id, name)"
      />
    </ul>
  </li>
</template>

<style scoped lang="scss">
.category-tree-node {
  &__row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.625rem 0.75rem;
    margin-bottom: 0.25rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background-color: var(--background);
    cursor: default;

    &:hover {
      background-color: var(--muted);
    }

    &--dragging {
      opacity: 0.45;
    }

    &--drop-target {
      border-color: var(--ring);
      background-color: color-mix(in srgb, var(--primary) 10%, transparent);
    }
  }

  &__handle {
    flex-shrink: 0;
    color: var(--muted-foreground);
    font-size: 1rem;
    line-height: 1;
    user-select: none;
    cursor: grab;

    &:active {
      cursor: grabbing;
    }
  }

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.375rem 0.75rem;
  }

  &__name {
    font-weight: 600;
  }

  &__slug {
    font-family: ui-monospace, monospace;
    font-size: 0.8125rem;
    color: var(--muted-foreground);
  }

  &__actions {
    display: flex;
    flex-shrink: 0;
    gap: 0.5rem;
  }

  &__children {
    list-style: none;
    margin: 0 0 0.5rem 1.25rem;
    padding: 0 0 0 0.75rem;
    border-left: 1px solid var(--border);
  }
}
</style>

import type { Category } from '@shared/types'

export interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[]
}

function sortTreeNodes(nodes: CategoryTreeNode[]) {
  nodes.sort((a, b) => a.name.localeCompare(b.name, 'ru'))
  nodes.forEach((node) => sortTreeNodes(node.children))
}

export function buildCategoryTree(categories: Category[]): CategoryTreeNode[] {
  const map = new Map<number, CategoryTreeNode>()

  for (const category of categories) {
    map.set(category.id, { ...category, children: [] })
  }

  const roots: CategoryTreeNode[] = []

  for (const category of categories) {
    const node = map.get(category.id)
    if (!node) continue

    if (category.parent_id && map.has(category.parent_id)) {
      map.get(category.parent_id)!.children.push(node)
    } else {
      roots.push(node)
    }
  }

  sortTreeNodes(roots)
  return roots
}

export function collectDescendantIds(
  categories: Category[],
  categoryId: number,
): Set<number> {
  const descendants = new Set<number>()
  const childrenByParent = new Map<number, number[]>()

  for (const category of categories) {
    if (category.parent_id === null) continue

    const siblings = childrenByParent.get(category.parent_id) ?? []
    siblings.push(category.id)
    childrenByParent.set(category.parent_id, siblings)
  }

  const stack = [...(childrenByParent.get(categoryId) ?? [])]

  while (stack.length > 0) {
    const currentId = stack.pop()!
    if (descendants.has(currentId)) continue

    descendants.add(currentId)
    stack.push(...(childrenByParent.get(currentId) ?? []))
  }

  return descendants
}

export function canMoveCategoryToParent(
  categories: Category[],
  categoryId: number,
  newParentId: number | null,
) {
  if (newParentId === null) {
    return true
  }

  if (newParentId === categoryId) {
    return false
  }

  return !collectDescendantIds(categories, categoryId).has(newParentId)
}

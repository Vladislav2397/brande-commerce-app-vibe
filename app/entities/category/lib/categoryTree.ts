import type { Category } from '@shared/types'

export interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[]
}

export interface FlatCategoryItem extends Category {
  depth: number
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

export function flattenCategoryTree(
  nodes: CategoryTreeNode[],
  depth = 0,
): FlatCategoryItem[] {
  const result: FlatCategoryItem[] = []

  for (const node of nodes) {
    const { children, ...category } = node
    result.push({ ...category, depth })
    if (children.length > 0) {
      result.push(...flattenCategoryTree(children, depth + 1))
    }
  }

  return result
}

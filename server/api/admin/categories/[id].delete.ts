import { handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'
import { assertCategoryCanBeDeleted, loadCategoryById } from '../../../utils/categories'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const id = getRouterParam(event, 'id')
    const categoryId = Number(id)

    if (!categoryId || Number.isNaN(categoryId)) {
      throw createError({ statusCode: 400, message: 'Invalid category ID' })
    }

    const db = useDb()
    const existing = await loadCategoryById(db, categoryId)

    if (!existing) {
      throw createError({ statusCode: 404, message: 'Category not found' })
    }

    await assertCategoryCanBeDeleted(db, categoryId)

    const { rowCount } = await db.query(
      'DELETE FROM categories WHERE id = $1',
      [categoryId],
    )

    if (!rowCount) {
      throw createError({ statusCode: 404, message: 'Category not found' })
    }

    return { success: true }
  } catch (error) {
    handleApiError(error, 'Failed to delete category')
  }
})

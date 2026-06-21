import { handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'
import { loadCategoryById } from '../../../utils/categories'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const id = getRouterParam(event, 'id')
    const categoryId = Number(id)

    if (!categoryId || Number.isNaN(categoryId)) {
      throw createError({ statusCode: 400, message: 'Invalid category ID' })
    }

    const db = useDb()
    const category = await loadCategoryById(db, categoryId)

    if (!category) {
      throw createError({ statusCode: 404, message: 'Category not found' })
    }

    return { category }
  } catch (error) {
    handleApiError(error, 'Failed to fetch category')
  }
})

import { handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'
import { loadAdminCategories } from '../../../utils/categories'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    const db = useDb()
    const categories = await loadAdminCategories(db)

    return { categories }
  } catch (error) {
    handleApiError(error, 'Failed to fetch categories')
  }
})

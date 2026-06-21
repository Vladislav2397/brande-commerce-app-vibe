import { handleApiError } from '../../utils/errors'
import { loadCategories } from '../../utils/productCatalog'

export default defineEventHandler(async () => {
  try {
    const db = useDb()
    const categories = await loadCategories(db)

    return { categories }
  } catch (error) {
    handleApiError(error, 'Failed to fetch categories')
  }
})

import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination'
import { handleApiError } from '../../utils/errors'
import { loadProductsList } from '../../utils/productCatalog'

export default defineEventHandler(async (event) => {
  try {
    const { offset, limit } = getPaginationParams(event, 20)
    const query = getQuery(event)
    const categoryId = query.categoryId ? Number(query.categoryId) : undefined
    const categorySlug = typeof query.category === 'string' ? query.category : undefined

    if (categoryId !== undefined && Number.isNaN(categoryId)) {
      throw createError({ statusCode: 400, message: 'Invalid category ID' })
    }

    const db = useDb()
    const { products, total } = await loadProductsList(db, {
      offset,
      limit,
      categoryId,
      categorySlug,
    })

    return {
      products,
      pagination: buildPaginationMeta(offset, limit, total),
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch products')
  }
})

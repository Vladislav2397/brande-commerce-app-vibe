import { handleApiError } from '../../utils/errors'
import { loadProductById } from '../../utils/productCatalog'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    const productId = Number(id)

    if (!productId || Number.isNaN(productId)) {
      throw createError({ statusCode: 400, message: 'Invalid product ID' })
    }

    const db = useDb()
    const product = await loadProductById(db, productId, true)

    if (!product) {
      throw createError({ statusCode: 404, message: 'Product not found' })
    }

    return { product }
  } catch (error) {
    handleApiError(error, 'Failed to fetch product')
  }
})

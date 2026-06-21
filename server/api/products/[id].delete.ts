import { handleApiError } from '../../utils/errors'
import { requireAdmin } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const id = getRouterParam(event, 'id')
    const productId = Number(id)

    if (!productId || Number.isNaN(productId)) {
      throw createError({ statusCode: 400, message: 'Invalid product ID' })
    }

    const db = useDb()
    const { rowCount } = await db.query(
      'DELETE FROM products WHERE id = $1',
      [productId],
    )

    if (!rowCount) {
      throw createError({ statusCode: 404, message: 'Product not found' })
    }

    return { success: true }
  } catch (error) {
    handleApiError(error, 'Failed to delete product')
  }
})

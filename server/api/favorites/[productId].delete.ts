import { handleApiError } from '../../utils/errors'
import { requireAuth } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const productId = Number(getRouterParam(event, 'productId'))

    if (!productId || Number.isNaN(productId)) {
      throw createError({ statusCode: 400, message: 'Invalid product ID' })
    }

    const db = useDb()
    const { rowCount } = await db.query(
      'DELETE FROM favorites WHERE user_id = $1 AND product_id = $2',
      [user.id, productId],
    )

    if (!rowCount) {
      throw createError({ statusCode: 404, message: 'Favorite not found' })
    }

    return { success: true, productId }
  } catch (error) {
    handleApiError(error, 'Failed to remove favorite')
  }
})

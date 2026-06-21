import { handleApiError } from '../../utils/errors'
import { requireAuth } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const db = useDb()

    const { rows } = await db.query<{ product_id: number }>(
      'SELECT product_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC',
      [user.id],
    )

    return {
      productIds: rows.map((row) => row.product_id),
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch favorite ids')
  }
})

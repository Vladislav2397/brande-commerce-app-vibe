import { handleApiError } from '../../utils/errors'
import { requireAuth } from '../../utils/auth'
import { loadProductById } from '../../utils/productCatalog'

interface DbFavoriteRow {
  product_id: number
  favorited_at: Date
}

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const db = useDb()

    const { rows } = await db.query<DbFavoriteRow>(
      `SELECT f.product_id, f.created_at AS favorited_at
       FROM favorites f
       WHERE f.user_id = $1
       ORDER BY f.created_at DESC`,
      [user.id],
    )

    const products = []

    for (const row of rows) {
      const product = await loadProductById(db, row.product_id, false)
      if (product) {
        products.push({
          ...product,
          favorited_at: row.favorited_at.toISOString(),
        })
      }
    }

    return { products }
  } catch (error) {
    handleApiError(error, 'Failed to fetch favorites')
  }
})

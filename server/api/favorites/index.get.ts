import { handleApiError } from '../../utils/errors'
import { requireAuth } from '../../utils/auth'

interface DbProduct {
  id: number
  name: string
  description: string
  price: string
  image_url: string
  stock: number
  created_at: Date
  updated_at: Date
  favorited_at: Date
}

function mapProduct(row: DbProduct) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    image_url: row.image_url,
    stock: row.stock,
    created_at: row.created_at.toISOString(),
    updated_at: row.updated_at.toISOString(),
    favorited_at: row.favorited_at.toISOString(),
  }
}

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const db = useDb()

    const { rows } = await db.query<DbProduct>(
      `SELECT p.*, f.created_at AS favorited_at
       FROM favorites f
       JOIN products p ON p.id = f.product_id
       WHERE f.user_id = $1
       ORDER BY f.created_at DESC`,
      [user.id],
    )

    return {
      products: rows.map(mapProduct),
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch favorites')
  }
})

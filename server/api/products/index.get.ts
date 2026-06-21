import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination'
import { handleApiError } from '../../utils/errors'

interface DbProduct {
  id: number
  name: string
  description: string
  price: string
  image_url: string
  stock: number
  created_at: Date
  updated_at: Date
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
  }
}

export default defineEventHandler(async (event) => {
  try {
    const { offset, limit } = getPaginationParams(event, 20)
    const db = useDb()

    const { rows: countRows } = await db.query<{ total: string }>(
      'SELECT COUNT(*)::int AS total FROM products',
    )
    const total = Number(countRows[0]?.total ?? 0)

    const { rows } = await db.query<DbProduct>(
      `SELECT * FROM products
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    )

    return {
      products: rows.map(mapProduct),
      pagination: buildPaginationMeta(offset, limit, total),
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch products')
  }
})

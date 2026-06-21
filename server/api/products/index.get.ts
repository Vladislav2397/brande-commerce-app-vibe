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
    const db = useDb()
    const { rows } = await db.query<DbProduct>(
      'SELECT * FROM products ORDER BY created_at DESC',
    )

    return { products: rows.map(mapProduct) }
  } catch (error) {
    handleApiError(error, 'Failed to fetch products')
  }
})

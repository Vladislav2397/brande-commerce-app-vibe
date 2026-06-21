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

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    const productId = Number(id)

    if (!productId || Number.isNaN(productId)) {
      throw createError({ statusCode: 400, message: 'Invalid product ID' })
    }

    const db = useDb()
    const { rows } = await db.query<DbProduct>(
      'SELECT * FROM products WHERE id = $1',
      [productId],
    )

    if (rows.length === 0) {
      throw createError({ statusCode: 404, message: 'Product not found' })
    }

    const product = rows[0]

    return {
      product: {
        id: product.id,
        name: product.name,
        description: product.description,
        price: Number(product.price),
        image_url: product.image_url,
        stock: product.stock,
        created_at: product.created_at.toISOString(),
        updated_at: product.updated_at.toISOString(),
      },
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch product')
  }
})

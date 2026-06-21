import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { requireAdmin } from '../../utils/auth'

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().default(''),
  price: z.number().positive('Price must be positive'),
  image_url: z.string().url('Invalid image URL').or(z.literal('')),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
})

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const id = getRouterParam(event, 'id')
    const productId = Number(id)

    if (!productId || Number.isNaN(productId)) {
      throw createError({ statusCode: 400, message: 'Invalid product ID' })
    }

    const body = await readBody(event)
    const parsed = productSchema.safeParse(body)

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: formatZodError(parsed.error) })
    }

    const { name, description, price, image_url, stock } = parsed.data
    const db = useDb()

    const { rows } = await db.query(
      `UPDATE products
       SET name = $1, description = $2, price = $3, image_url = $4, stock = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [name, description, price, image_url, stock, productId],
    )

    if (rows.length === 0) {
      throw createError({ statusCode: 404, message: 'Product not found' })
    }

    const product = rows[0]

    return {
      product: {
        ...product,
        price: Number(product.price),
        created_at: product.created_at.toISOString(),
        updated_at: product.updated_at.toISOString(),
      },
    }
  } catch (error) {
    handleApiError(error, 'Failed to update product')
  }
})

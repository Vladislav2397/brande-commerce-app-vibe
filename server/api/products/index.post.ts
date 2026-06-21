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

    const body = await readBody(event)
    const parsed = productSchema.safeParse(body)

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: formatZodError(parsed.error) })
    }

    const { name, description, price, image_url, stock } = parsed.data
    const db = useDb()

    const { rows } = await db.query(
      `INSERT INTO products (name, description, price, image_url, stock)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, description, price, image_url, stock],
    )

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
    handleApiError(error, 'Failed to create product')
  }
})

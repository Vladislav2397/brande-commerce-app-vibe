import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { requireAuth } from '../../utils/auth'

const favoriteSchema = z.object({
  productId: z.number().int().positive(),
})

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const body = await readBody(event)
    const parsed = favoriteSchema.safeParse(body)

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: formatZodError(parsed.error) })
    }

    const { productId } = parsed.data
    const db = useDb()

    const { rows: productRows } = await db.query(
      'SELECT id FROM products WHERE id = $1',
      [productId],
    )

    if (productRows.length === 0) {
      throw createError({ statusCode: 404, message: 'Product not found' })
    }

    try {
      await db.query(
        'INSERT INTO favorites (user_id, product_id) VALUES ($1, $2)',
        [user.id, productId],
      )
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'code' in err && err.code === '23505') {
        throw createError({ statusCode: 409, message: 'Product already in favorites' })
      }
      throw err
    }

    return { success: true, productId }
  } catch (error) {
    handleApiError(error, 'Failed to add favorite')
  }
})

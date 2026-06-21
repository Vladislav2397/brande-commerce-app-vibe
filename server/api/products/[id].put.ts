import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { requireAdmin } from '../../utils/auth'
import { loadProductById } from '../../utils/productCatalog'
import { replaceProductVariants } from '../../utils/productVariants'

const optionSchema = z.object({
  name: z.string().min(1),
  values: z.array(z.string().min(1)).min(1),
})

const variantSchema = z.object({
  optionValues: z.array(z.string().min(1)),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  sku: z.string().optional(),
  image_url: z.string().optional(),
  is_default: z.boolean().optional(),
})

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().default(''),
  price: z.number().positive('Price must be positive'),
  image_url: z.string().url('Invalid image URL').or(z.literal('')),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  category_id: z.number().int().positive().nullable().optional(),
  options: z.array(optionSchema).optional(),
  variants: z.array(variantSchema).optional(),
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

    const { name, description, price, image_url, stock, category_id, options, variants } = parsed.data
    const hasVariants = (options?.length ?? 0) > 0 && (variants?.length ?? 0) > 0
    const db = useDb()
    const client = await db.connect()

    try {
      await client.query('BEGIN')

      const { rows } = await client.query(
        `UPDATE products
         SET name = $1, description = $2, price = $3, image_url = $4,
             stock = $5, category_id = $6, has_variants = $7, updated_at = NOW()
         WHERE id = $8
         RETURNING id`,
        [
          name,
          description,
          hasVariants ? price : price,
          image_url,
          hasVariants ? 0 : stock,
          category_id ?? null,
          hasVariants,
          productId,
        ],
      )

      if (rows.length === 0) {
        throw createError({ statusCode: 404, message: 'Product not found' })
      }

      if (options !== undefined && variants !== undefined) {
        await replaceProductVariants(client, productId, options, variants)
      }

      await client.query('COMMIT')

      const product = await loadProductById(db, productId, true)
      return { product }
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  } catch (error) {
    handleApiError(error, 'Failed to update product')
  }
})

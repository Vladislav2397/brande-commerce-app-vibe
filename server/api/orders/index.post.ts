import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { requireAuth } from '../../utils/auth'
import { syncProductAggregates } from '../../utils/productVariants'

const orderSchema = z.object({
  shippingAddress: z.string().min(5, 'Shipping address is required'),
  items: z.array(
    z.object({
      productId: z.number().int().positive(),
      variantId: z.number().int().positive().optional(),
      quantity: z.number().int().positive(),
    }),
  ).min(1, 'Order must contain at least one item'),
})

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const body = await readBody(event)
    const parsed = orderSchema.safeParse(body)

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: formatZodError(parsed.error) })
    }

    const { shippingAddress, items } = parsed.data
    const db = useDb()
    const client = await db.connect()

    try {
      await client.query('BEGIN')

      let total = 0
      const orderItems: Array<{
        productId: number
        variantId: number | null
        variantLabel: string
        quantity: number
        price: number
      }> = []

      const affectedProductIds = new Set<number>()

      for (const item of items) {
        const { rows: productRows } = await client.query<{
          id: number
          price: string
          stock: number
          name: string
          has_variants: boolean
        }>(
          'SELECT id, price, stock, name, has_variants FROM products WHERE id = $1 FOR UPDATE',
          [item.productId],
        )

        if (productRows.length === 0) {
          throw createError({
            statusCode: 400,
            message: `Product ${item.productId} not found`,
          })
        }

        const product = productRows[0]

        if (product.has_variants) {
          if (!item.variantId) {
            throw createError({
              statusCode: 400,
              message: `Выберите вариант для "${product.name}"`,
            })
          }

          const { rows: variantRows } = await client.query<{
            id: number
            price: string
            stock: number
            image_url: string
          }>(
            `SELECT id, price, stock, image_url
             FROM product_variants
             WHERE id = $1 AND product_id = $2
             FOR UPDATE`,
            [item.variantId, item.productId],
          )

          if (variantRows.length === 0) {
            throw createError({
              statusCode: 400,
              message: `Variant not found for "${product.name}"`,
            })
          }

          const variant = variantRows[0]

          if (variant.stock < item.quantity) {
            throw createError({
              statusCode: 400,
              message: `Insufficient stock for "${product.name}"`,
            })
          }

          const { rows: labelRows } = await client.query<{ value: string }>(
            `SELECT pov.value
             FROM product_variant_option_values pvov
             JOIN product_option_values pov ON pov.id = pvov.option_value_id
             JOIN product_options po ON po.id = pov.option_id
             WHERE pvov.variant_id = $1
             ORDER BY po.sort_order ASC, pov.sort_order ASC`,
            [variant.id],
          )

          const variantLabel = labelRows.map((row) => row.value).join(' / ')
          const price = Number(variant.price)
          total += price * item.quantity

          orderItems.push({
            productId: product.id,
            variantId: variant.id,
            variantLabel,
            quantity: item.quantity,
            price,
          })

          await client.query(
            'UPDATE product_variants SET stock = stock - $1 WHERE id = $2',
            [item.quantity, variant.id],
          )

          affectedProductIds.add(product.id)
        } else {
          if (item.variantId) {
            throw createError({
              statusCode: 400,
              message: `Product "${product.name}" has no variants`,
            })
          }

          if (product.stock < item.quantity) {
            throw createError({
              statusCode: 400,
              message: `Insufficient stock for "${product.name}"`,
            })
          }

          const price = Number(product.price)
          total += price * item.quantity

          orderItems.push({
            productId: product.id,
            variantId: null,
            variantLabel: '',
            quantity: item.quantity,
            price,
          })

          await client.query(
            'UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2',
            [item.quantity, product.id],
          )
        }
      }

      for (const productId of affectedProductIds) {
        await syncProductAggregates(client, productId)
      }

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (user_id, status, total, shipping_address)
         VALUES ($1, 'pending', $2, $3)
         RETURNING *`,
        [user.id, total, shippingAddress],
      )

      const order = orderRows[0]

      for (const item of orderItems) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, variant_id, variant_label, quantity, price_at_purchase)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [order.id, item.productId, item.variantId, item.variantLabel, item.quantity, item.price],
        )
      }

      await client.query('COMMIT')

      return {
        order: {
          id: order.id,
          user_id: order.user_id,
          status: order.status,
          total: Number(order.total),
          shipping_address: order.shipping_address,
          created_at: order.created_at.toISOString(),
        },
      }
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  } catch (error) {
    handleApiError(error, 'Failed to create order')
  }
})

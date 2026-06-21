import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { requireAuth } from '../../utils/auth'

const orderSchema = z.object({
  shippingAddress: z.string().min(5, 'Shipping address is required'),
  items: z.array(
    z.object({
      productId: z.number().int().positive(),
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
        quantity: number
        price: number
      }> = []

      for (const item of items) {
        const { rows } = await client.query<{
          id: number
          price: string
          stock: number
          name: string
        }>(
          'SELECT id, price, stock, name FROM products WHERE id = $1 FOR UPDATE',
          [item.productId],
        )

        if (rows.length === 0) {
          throw createError({
            statusCode: 400,
            message: `Product ${item.productId} not found`,
          })
        }

        const product = rows[0]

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
          quantity: item.quantity,
          price,
        })

        await client.query(
          'UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2',
          [item.quantity, product.id],
        )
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
          `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
           VALUES ($1, $2, $3, $4)`,
          [order.id, item.productId, item.quantity, item.price],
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

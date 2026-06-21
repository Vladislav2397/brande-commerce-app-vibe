import { z } from 'zod'
import { formatZodError, handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'

const ORDER_STATUSES = ['pending', 'processing', 'completed', 'cancelled'] as const

const updateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
})

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const id = getRouterParam(event, 'id')
    const orderId = Number(id)

    if (!orderId || Number.isNaN(orderId)) {
      throw createError({ statusCode: 400, message: 'Invalid order ID' })
    }

    const body = await readBody(event)
    const parsed = updateSchema.safeParse(body)

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: formatZodError(parsed.error) })
    }

    const db = useDb()
    const { rows } = await db.query(
      `UPDATE orders SET status = $1 WHERE id = $2 RETURNING id, user_id, status, total, shipping_address, created_at`,
      [parsed.data.status, orderId],
    )

    if (rows.length === 0) {
      throw createError({ statusCode: 404, message: 'Order not found' })
    }

    const order = rows[0]

    const { rows: userRows } = await db.query(
      'SELECT email, name FROM users WHERE id = $1',
      [order.user_id],
    )

    const { rows: items } = await db.query(
      `SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price_at_purchase,
              p.name AS product_name
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = $1`,
      [order.id],
    )

    return {
      order: {
        id: order.id,
        user_id: order.user_id,
        user_email: userRows[0]?.email,
        user_name: userRows[0]?.name,
        status: order.status,
        total: Number(order.total),
        shipping_address: order.shipping_address,
        created_at: order.created_at.toISOString(),
        items: items.map((item) => ({
          id: item.id,
          order_id: item.order_id,
          product_id: item.product_id,
          quantity: item.quantity,
          price_at_purchase: Number(item.price_at_purchase),
          product_name: item.product_name,
        })),
      },
    }
  } catch (error) {
    handleApiError(error, 'Failed to update order')
  }
})

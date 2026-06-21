import { z } from 'zod'
import { formatZodError, handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'

const ORDER_STATUSES = ['pending', 'processing', 'completed', 'cancelled'] as const

const updateSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  shippingAddress: z.string().trim().min(5, 'Shipping address must be at least 5 characters').optional(),
}).refine(
  (data) => data.status !== undefined || data.shippingAddress !== undefined,
  { message: 'At least one field must be provided' },
)

async function fetchAdminOrder(db: ReturnType<typeof useDb>, orderId: number) {
  const { rows } = await db.query(
    `SELECT o.id, o.user_id, o.status, o.total, o.shipping_address, o.created_at,
            u.email AS user_email,
            u.name AS user_name
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE o.id = $1`,
    [orderId],
  )

  if (rows.length === 0) {
    return null
  }

  const order = rows[0]

  const { rows: items } = await db.query(
    `SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price_at_purchase,
            p.name AS product_name
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = $1`,
    [order.id],
  )

  return {
    id: order.id,
    user_id: order.user_id,
    user_email: order.user_email,
    user_name: order.user_name,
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
  }
}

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
    const updates: string[] = []
    const values: unknown[] = []
    let paramIndex = 1

    if (parsed.data.status !== undefined) {
      updates.push(`status = $${paramIndex++}`)
      values.push(parsed.data.status)
    }

    if (parsed.data.shippingAddress !== undefined) {
      updates.push(`shipping_address = $${paramIndex++}`)
      values.push(parsed.data.shippingAddress)
    }

    values.push(orderId)

    const { rows } = await db.query(
      `UPDATE orders SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id`,
      values,
    )

    if (rows.length === 0) {
      throw createError({ statusCode: 404, message: 'Order not found' })
    }

    const order = await fetchAdminOrder(db, orderId)

    if (!order) {
      throw createError({ statusCode: 404, message: 'Order not found' })
    }

    return { order }
  } catch (error) {
    handleApiError(error, 'Failed to update order')
  }
})

import { handleApiError } from '../../utils/errors'
import { requireAuth } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    const db = useDb()

    const { rows: orders } = await db.query(
      `SELECT id, user_id, status, total, shipping_address, created_at
       FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [user.id],
    )

    const result = []

    for (const order of orders) {
      const { rows: items } = await db.query(
        `SELECT oi.id, oi.order_id, oi.product_id, oi.variant_id, oi.variant_label,
                oi.quantity, oi.price_at_purchase, p.name AS product_name
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = $1`,
        [order.id],
      )

      result.push({
        id: order.id,
        user_id: order.user_id,
        status: order.status,
        total: Number(order.total),
        shipping_address: order.shipping_address,
        created_at: order.created_at.toISOString(),
        items: items.map((item) => ({
          id: item.id,
          order_id: item.order_id,
          product_id: item.product_id,
          variant_id: item.variant_id,
          variant_label: item.variant_label || undefined,
          quantity: item.quantity,
          price_at_purchase: Number(item.price_at_purchase),
          product_name: item.product_name,
        })),
      })
    }

    return { orders: result }
  } catch (error) {
    handleApiError(error, 'Failed to fetch orders')
  }
})

import { handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    const db = useDb()

    const { rows: orders } = await db.query(
      `SELECT o.id, o.user_id, o.status, o.total, o.shipping_address, o.created_at,
              u.email AS user_email
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`,
    )

    const result = []

    for (const order of orders) {
      const { rows: items } = await db.query(
        `SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price_at_purchase,
                p.name AS product_name
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = $1`,
        [order.id],
      )

      result.push({
        id: order.id,
        user_id: order.user_id,
        user_email: order.user_email,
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
      })
    }

    return { orders: result }
  } catch (error) {
    handleApiError(error, 'Failed to fetch orders')
  }
})

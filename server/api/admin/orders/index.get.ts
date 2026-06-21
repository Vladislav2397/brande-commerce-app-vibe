import { handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'
import { getPaginationParams, buildPaginationMeta } from '../../../utils/pagination'
import { buildAdminOrdersSqlQuery, parseAdminOrdersQuery } from '../../../utils/adminOrdersQuery'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    const { offset, limit } = getPaginationParams(event, 10)
    const filters = parseAdminOrdersQuery(event)
    const { whereClause, orderClause, params, limitParamIndex, offsetParamIndex } = buildAdminOrdersSqlQuery(filters)
    const db = useDb()

    const countParams = [...params]
    const { rows: countRows } = await db.query<{ total: string }>(
      `SELECT COUNT(*)::int AS total
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ${whereClause}`,
      countParams,
    )
    const total = Number(countRows[0]?.total ?? 0)

    const listParams = [...params, limit, offset]
    const { rows: orders } = await db.query(
      `SELECT o.id, o.user_id, o.status, o.total, o.shipping_address, o.created_at,
              u.email AS user_email,
              u.name AS user_name
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ${whereClause}
       ${orderClause}
       LIMIT $${limitParamIndex} OFFSET $${offsetParamIndex}`,
      listParams,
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
          variant_id: item.variant_id,
          variant_label: item.variant_label || undefined,
          quantity: item.quantity,
          price_at_purchase: Number(item.price_at_purchase),
          product_name: item.product_name,
        })),
      })
    }

    return {
      orders: result,
      pagination: buildPaginationMeta(offset, limit, total),
      filters,
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch orders')
  }
})

import { handleApiError } from '../../utils/errors'
import { requireAdmin } from '../../utils/auth'

interface SummaryRow {
  users_count: string
  products_count: string
  orders_count: string
  total_revenue: string
  favorites_count: string
}

interface PopularProductRow {
  id: number
  name: string
  image_url: string
  orders_quantity: string
  favorites_count: string
  revenue: string
}

interface OrdersByDayRow {
  date: Date
  orders_count: string
  revenue: string
}

interface OrdersByStatusRow {
  status: string
  count: string
}

function fillOrdersByDay(rows: OrdersByDayRow[], days: number) {
  const map = new Map<string, { ordersCount: number; revenue: number }>()

  for (const row of rows) {
    const key = row.date.toISOString().slice(0, 10)
    map.set(key, {
      ordersCount: Number(row.orders_count),
      revenue: Number(row.revenue),
    })
  }

  const result: Array<{ date: string; ordersCount: number; revenue: number }> = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    const key = date.toISOString().slice(0, 10)
    const entry = map.get(key)

    result.push({
      date: key,
      ordersCount: entry?.ordersCount ?? 0,
      revenue: entry?.revenue ?? 0,
    })
  }

  return result
}

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    const db = useDb()

    const { rows: summaryRows } = await db.query<SummaryRow>(
      `SELECT
         (SELECT COUNT(*)::int FROM users WHERE role = 'user') AS users_count,
         (SELECT COUNT(*)::int FROM products) AS products_count,
         (SELECT COUNT(*)::int FROM orders) AS orders_count,
         (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'cancelled') AS total_revenue,
         (SELECT COUNT(*)::int FROM favorites) AS favorites_count`,
    )

    const summaryRow = summaryRows[0]
    const ordersCount = Number(summaryRow?.orders_count ?? 0)
    const totalRevenue = Number(summaryRow?.total_revenue ?? 0)

    const { rows: popularRows } = await db.query<PopularProductRow>(
      `SELECT
         p.id,
         p.name,
         p.image_url,
         COALESCE(SUM(oi.quantity), 0)::int AS orders_quantity,
         COUNT(DISTINCT f.user_id)::int AS favorites_count,
         COALESCE(SUM(oi.quantity * oi.price_at_purchase), 0) AS revenue
       FROM products p
       LEFT JOIN order_items oi ON oi.product_id = p.id
       LEFT JOIN favorites f ON f.product_id = p.id
       GROUP BY p.id, p.name, p.image_url
       ORDER BY orders_quantity DESC, favorites_count DESC, p.name ASC
       LIMIT 10`,
    )

    const { rows: ordersByDayRows } = await db.query<OrdersByDayRow>(
      `SELECT
         DATE(created_at) AS date,
         COUNT(*)::int AS orders_count,
         COALESCE(SUM(total), 0) AS revenue
       FROM orders
       WHERE created_at >= NOW() - INTERVAL '30 days'
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
    )

    const { rows: ordersByStatusRows } = await db.query<OrdersByStatusRow>(
      `SELECT status, COUNT(*)::int AS count
       FROM orders
       GROUP BY status
       ORDER BY count DESC`,
    )

    return {
      summary: {
        usersCount: Number(summaryRow?.users_count ?? 0),
        productsCount: Number(summaryRow?.products_count ?? 0),
        ordersCount,
        totalRevenue,
        favoritesCount: Number(summaryRow?.favorites_count ?? 0),
        averageOrderValue: ordersCount > 0 ? Math.round(totalRevenue / ordersCount) : 0,
      },
      popularProducts: popularRows.map((row) => ({
        id: row.id,
        name: row.name,
        image_url: row.image_url,
        ordersQuantity: Number(row.orders_quantity),
        favoritesCount: Number(row.favorites_count),
        revenue: Number(row.revenue),
      })),
      ordersByDay: fillOrdersByDay(ordersByDayRows, 30),
      ordersByStatus: ordersByStatusRows.map((row) => ({
        status: row.status,
        count: Number(row.count),
      })),
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch analytics')
  }
})

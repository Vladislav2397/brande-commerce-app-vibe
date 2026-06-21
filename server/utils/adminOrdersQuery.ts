import { z } from 'zod'
import type { H3Event } from 'h3'

const ORDER_STATUSES = ['pending', 'processing', 'completed', 'cancelled'] as const

export const adminOrdersQuerySchema = z.object({
  sortBy: z.enum(['date', 'status']).default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  status: z.enum(ORDER_STATUSES).optional(),
  userId: z.coerce.number().int().positive().optional(),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
})

export type AdminOrdersQuery = z.infer<typeof adminOrdersQuerySchema>

export interface AdminOrdersSqlQuery {
  whereClause: string
  orderClause: string
  params: unknown[]
  limitParamIndex: number
  offsetParamIndex: number
}

const STATUS_ORDER = `CASE o.status
  WHEN 'pending' THEN 1
  WHEN 'processing' THEN 2
  WHEN 'completed' THEN 3
  WHEN 'cancelled' THEN 4
  ELSE 5
END`

/** Строит WHERE/ORDER BY и параметры для списка заказов админки */
export function buildAdminOrdersSqlQuery(filters: AdminOrdersQuery): AdminOrdersSqlQuery {
  const conditions: string[] = []
  const params: unknown[] = []
  let paramIndex = 1

  if (filters.status) {
    conditions.push(`o.status = $${paramIndex++}`)
    params.push(filters.status)
  }

  if (filters.userId) {
    conditions.push(`o.user_id = $${paramIndex++}`)
    params.push(filters.userId)
  }

  if (filters.dateFrom) {
    conditions.push(`o.created_at >= $${paramIndex++}::date`)
    params.push(filters.dateFrom)
  }

  if (filters.dateTo) {
    conditions.push(`o.created_at < ($${paramIndex++}::date + INTERVAL '1 day')`)
    params.push(filters.dateTo)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const orderClause = filters.sortBy === 'status'
    ? `ORDER BY ${STATUS_ORDER} ${filters.sortOrder === 'asc' ? 'ASC' : 'DESC'}, o.created_at DESC`
    : `ORDER BY o.created_at ${filters.sortOrder === 'asc' ? 'ASC' : 'DESC'}`

  const limitParamIndex = paramIndex++
  const offsetParamIndex = paramIndex

  return {
    whereClause,
    orderClause,
    params,
    limitParamIndex,
    offsetParamIndex,
  }
}

/** Парсит query-параметры списка заказов админки */
export function parseAdminOrdersQuery(event: H3Event) {
  const query = getQuery(event)

  return adminOrdersQuerySchema.parse({
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
    status: query.status || undefined,
    userId: query.userId || undefined,
    dateFrom: query.dateFrom || undefined,
    dateTo: query.dateTo || undefined,
  })
}

import { z } from 'zod'
import { handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'

const querySchema = z.object({
  excludeIds: z.string().optional(),
})

function parseExcludeIds(raw?: string) {
  if (!raw) {
    return []
  }

  return raw
    .split(',')
    .map((value) => Number(value.trim()))
    .filter((id) => Number.isInteger(id) && id > 0)
}

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    const query = getQuery(event)
    const parsed = querySchema.safeParse({
      excludeIds: query.excludeIds || undefined,
    })

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: 'Invalid query parameters' })
    }

    const excludeIds = parseExcludeIds(parsed.data.excludeIds)
    const db = useDb()
    const params: unknown[] = []
    let sql = `SELECT COUNT(*)::int AS count
               FROM orders
               WHERE status = 'pending'`

    if (excludeIds.length > 0) {
      params.push(excludeIds)
      sql += ` AND NOT (id = ANY($1::int[]))`
    }

    const { rows } = await db.query<{ count: string }>(sql, params)

    return {
      count: Number(rows[0]?.count ?? 0),
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch new orders count')
  }
})

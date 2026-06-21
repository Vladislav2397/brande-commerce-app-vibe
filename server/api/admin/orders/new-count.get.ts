import { z } from 'zod'
import { handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'

const querySchema = z.object({
  since: z.string().datetime().optional(),
})

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    const query = getQuery(event)
    const parsed = querySchema.safeParse({
      since: query.since || undefined,
    })

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: 'Invalid since parameter' })
    }

    const db = useDb()
    const params: unknown[] = []
    let sql = `SELECT COUNT(*)::int AS count
               FROM orders
               WHERE status = 'pending'`

    if (parsed.data.since) {
      params.push(parsed.data.since)
      sql += ` AND created_at > $1::timestamptz`
    }

    const { rows } = await db.query<{ count: string }>(sql, params)

    return {
      count: Number(rows[0]?.count ?? 0),
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch new orders count')
  }
})

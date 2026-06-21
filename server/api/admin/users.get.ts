import { handleApiError } from '../../utils/errors'
import { requireAdmin } from '../../utils/auth'
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    const { offset, limit } = getPaginationParams(event, 10)
    const db = useDb()

    const { rows: countRows } = await db.query<{ total: string }>(
      'SELECT COUNT(*)::int AS total FROM users',
    )
    const total = Number(countRows[0]?.total ?? 0)

    const { rows } = await db.query(
      `SELECT id, email, name, role, created_at
       FROM users
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    )

    return {
      users: rows.map((user) => ({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        created_at: user.created_at.toISOString(),
      })),
      pagination: buildPaginationMeta(offset, limit, total),
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch users')
  }
})

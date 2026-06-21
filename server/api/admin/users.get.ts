import { handleApiError } from '../../utils/errors'
import { requireAdmin } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    const db = useDb()

    const { rows } = await db.query(
      `SELECT id, email, role, created_at
       FROM users
       ORDER BY created_at DESC`,
    )

    return {
      users: rows.map((user) => ({
        id: user.id,
        email: user.email,
        role: user.role,
        created_at: user.created_at.toISOString(),
      })),
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch users')
  }
})

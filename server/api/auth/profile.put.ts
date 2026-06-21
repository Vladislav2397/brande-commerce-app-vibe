import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { getUserById, requireAuth } from '../../utils/auth'

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long'),
})

export default defineEventHandler(async (event) => {
  try {
    const currentUser = await requireAuth(event)
    const body = await readBody(event)
    const parsed = profileSchema.safeParse(body)

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: formatZodError(parsed.error) })
    }

    const db = useDb()
    const { rows } = await db.query(
      `UPDATE users SET name = $1 WHERE id = $2 RETURNING id`,
      [parsed.data.name, currentUser.id],
    )

    if (rows.length === 0) {
      throw createError({ statusCode: 404, message: 'User not found' })
    }

    const user = await getUserById(currentUser.id)

    return { user }
  } catch (error) {
    handleApiError(error, 'Failed to update profile')
  }
})

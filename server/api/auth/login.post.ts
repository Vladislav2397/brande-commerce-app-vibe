import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { verifyPassword } from '../../utils/hash'
import { createSession } from '../../utils/auth'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const parsed = loginSchema.safeParse(body)

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: formatZodError(parsed.error) })
    }

    const { email, password } = parsed.data
    const db = useDb()

    const { rows } = await db.query<{ id: number; password_hash: string }>(
      'SELECT id, password_hash FROM users WHERE email = $1',
      [email.toLowerCase()],
    )

    if (rows.length === 0) {
      throw createError({ statusCode: 401, message: 'Invalid email or password' })
    }

    const valid = await verifyPassword(password, rows[0].password_hash)

    if (!valid) {
      throw createError({ statusCode: 401, message: 'Invalid email or password' })
    }

    await createSession(event, rows[0].id)

    const user = await getCurrentUser(event)

    return { user }
  } catch (error) {
    handleApiError(error, 'Login failed')
  }
})

import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { verifyPassword } from '../../utils/hash'
import { createSession, getUserById } from '../../utils/auth'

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

    const dbUser = rows[0]

    if (!dbUser) {
      throw createError({ statusCode: 401, message: 'Invalid email or password' })
    }

    const valid = await verifyPassword(password, dbUser.password_hash)

    if (!valid) {
      throw createError({ statusCode: 401, message: 'Invalid email or password' })
    }

    await createSession(event, dbUser.id)

    const user = await getUserById(dbUser.id)

    return { user }
  } catch (error) {
    handleApiError(error, 'Login failed')
  }
})

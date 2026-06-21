import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { hashPassword } from '../../utils/hash'
import { createSession, getUserById } from '../../utils/auth'

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const parsed = registerSchema.safeParse(body)

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: formatZodError(parsed.error) })
    }

    const { name, email, password } = parsed.data
    const passwordHash = await hashPassword(password)
    const db = useDb()

    try {
      const { rows } = await db.query<{ id: number }>(
        `INSERT INTO users (email, password_hash, role, name)
         VALUES ($1, $2, 'user', $3)
         RETURNING id`,
        [email.toLowerCase(), passwordHash, name],
      )

      const dbUser = rows[0]

      if (!dbUser) {
        throw createError({ statusCode: 500, message: 'Failed to create user' })
      }

      await createSession(event, dbUser.id)

      const user = await getUserById(dbUser.id)

      return { user }
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'code' in err && err.code === '23505') {
        throw createError({ statusCode: 409, message: 'Email already registered' })
      }
      throw err
    }
  } catch (error) {
    handleApiError(error, 'Registration failed')
  }
})

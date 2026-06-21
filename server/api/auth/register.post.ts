import { z } from 'zod'
import { formatZodError, handleApiError } from '../../utils/errors'
import { hashPassword } from '../../utils/hash'
import { createSession } from '../../utils/auth'

const registerSchema = z.object({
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

    const { email, password } = parsed.data
    const passwordHash = await hashPassword(password)
    const db = useDb()

    try {
      const { rows } = await db.query(
        `INSERT INTO users (email, password_hash, role)
         VALUES ($1, $2, 'user')
         RETURNING id`,
        [email.toLowerCase(), passwordHash],
      )

      await createSession(event, rows[0].id)

      const user = await getCurrentUser(event)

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

import { randomUUID } from 'node:crypto'
import type { H3Event } from 'h3'
import type { User, UserRole } from '../types/user'

const SESSION_COOKIE = 'session_id'
const SESSION_TTL_DAYS = 7

interface DbUser {
  id: number
  email: string
  name: string
  role: UserRole
  created_at: Date
}

function mapUser(row: DbUser): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    created_at: row.created_at.toISOString(),
  }
}

/** Возвращает текущего пользователя по сессионной cookie или null */
export async function getCurrentUser(event: H3Event): Promise<User | null> {
  const sessionId = getCookie(event, SESSION_COOKIE)
  if (!sessionId) return null

  const db = useDb()
  const { rows } = await db.query<DbUser>(
    `SELECT u.id, u.email, u.name, u.role, u.created_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = $1 AND s.expires_at > NOW()`,
    [sessionId],
  )

  if (rows.length === 0) return null

  return mapUser(rows[0])
}

/** Возвращает пользователя по id */
export async function getUserById(userId: number): Promise<User | null> {
  const db = useDb()
  const { rows } = await db.query<DbUser>(
    'SELECT id, email, name, role, created_at FROM users WHERE id = $1',
    [userId],
  )

  if (rows.length === 0) return null

  return mapUser(rows[0])
}

/** Создаёт сессию и устанавливает HTTP-only cookie */
export async function createSession(event: H3Event, userId: number): Promise<void> {
  const sessionId = randomUUID()
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + SESSION_TTL_DAYS)

  const db = useDb()
  await db.query(
    'INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)',
    [sessionId, userId, expiresAt],
  )

  const config = useRuntimeConfig()
  const isProduction = process.env.NODE_ENV === 'production'

  setCookie(event, SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  })
}

/** Удаляет сессию и очищает cookie */
export async function destroySession(event: H3Event): Promise<void> {
  const sessionId = getCookie(event, SESSION_COOKIE)

  if (sessionId) {
    const db = useDb()
    await db.query('DELETE FROM sessions WHERE id = $1', [sessionId])
  }

  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

/** Требует авторизованного пользователя, иначе 401 */
export async function requireAuth(event: H3Event): Promise<User> {
  const user = await getCurrentUser(event)

  if (!user) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  return user
}

/** Требует роль admin, иначе 403 */
export async function requireAdmin(event: H3Event): Promise<User> {
  const user = await requireAuth(event)

  if (user.role !== 'admin') {
    throw createError({ statusCode: 403, message: 'Forbidden: admin access required' })
  }

  return user
}

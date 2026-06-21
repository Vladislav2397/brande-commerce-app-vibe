import { Pool } from 'pg'

let pool: Pool | null = null

/** Возвращает singleton-пул подключений к PostgreSQL */
export function useDb(): Pool {
  if (!pool) {
    const config = useRuntimeConfig()
    const connectionString = config.databaseUrl || process.env.DATABASE_URL

    if (!connectionString) {
      throw createError({
        statusCode: 500,
        message: 'DATABASE_URL is not configured',
      })
    }

    pool = new Pool({ connectionString })
  }

  return pool
}

import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Pool } from 'pg'
import bcrypt from 'bcryptjs'

const __dirname = dirname(fileURLToPath(import.meta.url))

async function runMigrations() {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    console.error('DATABASE_URL environment variable is required')
    process.exit(1)
  }

  const pool = new Pool({ connectionString })

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    const migrationsDir = join(__dirname, 'migrations')
    const files = readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort()

    for (const file of files) {
      const { rows } = await pool.query(
        'SELECT 1 FROM schema_migrations WHERE filename = $1',
        [file],
      )

      if (rows.length > 0) {
        console.log(`Skipping ${file} (already applied)`)
        continue
      }

      const sql = readFileSync(join(migrationsDir, file), 'utf-8')
      await pool.query('BEGIN')
      try {
        await pool.query(sql)
        await pool.query(
          'INSERT INTO schema_migrations (filename) VALUES ($1)',
          [file],
        )
        await pool.query('COMMIT')
        console.log(`Applied ${file}`)
      } catch (err) {
        await pool.query('ROLLBACK')
        throw err
      }
    }

    // Seed admin user
    const adminEmail = 'admin@shop.local'
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
    const passwordHash = await bcrypt.hash(adminPassword, 10)

    const { rows: existingAdmin } = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [adminEmail],
    )

    if (existingAdmin.length === 0) {
      await pool.query(
        `INSERT INTO users (email, password_hash, role, name) VALUES ($1, $2, 'admin', 'Администратор')`,
        [adminEmail, passwordHash],
      )
      console.log(`Seeded admin user: ${adminEmail}`)
    } else {
      await pool.query(
        `UPDATE users SET name = 'Администратор' WHERE email = $1 AND (name IS NULL OR name = '')`,
        [adminEmail],
      )
      console.log('Admin user already exists')
    }

    console.log('Migrations completed successfully')
  } finally {
    await pool.end()
  }
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})

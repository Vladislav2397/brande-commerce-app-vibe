import { z } from 'zod'
import { formatZodError, handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'
import {
  ensureUniqueSlug,
  loadCategoryById,
  slugifyCategoryName,
  validateParentCategory,
} from '../../../utils/categories'

const categorySchema = z.object({
  name: z.string().min(1, 'Название обязательно'),
  slug: z.string().min(1, 'Slug обязателен').regex(/^[a-z0-9-]+$/, 'Slug может содержать только a-z, 0-9 и -').optional(),
  parent_id: z.number().int().positive().nullable().optional(),
})

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const body = await readBody(event)
    const parsed = categorySchema.safeParse(body)

    if (!parsed.success) {
      throw createError({ statusCode: 400, message: formatZodError(parsed.error) })
    }

    const { name, parent_id = null } = parsed.data
    const slug = parsed.data.slug?.trim() || slugifyCategoryName(name)

    if (!slug) {
      throw createError({ statusCode: 400, message: 'Не удалось сгенерировать slug' })
    }

    const db = useDb()
    await validateParentCategory(db, parent_id ?? null)

    const isUnique = await ensureUniqueSlug(db, slug)
    if (!isUnique) {
      throw createError({ statusCode: 400, message: 'Категория с таким slug уже существует' })
    }

    const { rows } = await db.query(
      `INSERT INTO categories (name, slug, parent_id)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [name.trim(), slug, parent_id ?? null],
    )

    const categoryId = rows[0]?.id as number
    const category = await loadCategoryById(db, categoryId)

    return { category }
  } catch (error) {
    handleApiError(error, 'Failed to create category')
  }
})

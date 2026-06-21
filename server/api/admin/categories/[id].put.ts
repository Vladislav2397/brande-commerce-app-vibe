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

    const id = getRouterParam(event, 'id')
    const categoryId = Number(id)

    if (!categoryId || Number.isNaN(categoryId)) {
      throw createError({ statusCode: 400, message: 'Invalid category ID' })
    }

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
    const existing = await loadCategoryById(db, categoryId)

    if (!existing) {
      throw createError({ statusCode: 404, message: 'Category not found' })
    }

    await validateParentCategory(db, parent_id ?? null, categoryId)

    const isUnique = await ensureUniqueSlug(db, slug, categoryId)
    if (!isUnique) {
      throw createError({ statusCode: 400, message: 'Категория с таким slug уже существует' })
    }

    const { rows } = await db.query(
      `UPDATE categories
       SET name = $1, slug = $2, parent_id = $3
       WHERE id = $4
       RETURNING id`,
      [name.trim(), slug, parent_id ?? null, categoryId],
    )

    if (rows.length === 0) {
      throw createError({ statusCode: 404, message: 'Category not found' })
    }

    const category = await loadCategoryById(db, categoryId)
    return { category }
  } catch (error) {
    handleApiError(error, 'Failed to update category')
  }
})

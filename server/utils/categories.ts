interface DbCategoryRow {
  id: number
  name: string
  slug: string
  parent_id: number | null
  created_at?: Date
}

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
}

export function slugifyCategoryName(name: string) {
  const normalized = name
    .trim()
    .toLowerCase()
    .split('')
    .map((char) => CYRILLIC_TO_LATIN[char] ?? char)
    .join('')

  return normalized
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function mapCategory(row: DbCategoryRow, productsCount?: number) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    parent_id: row.parent_id,
    ...(productsCount !== undefined ? { products_count: productsCount } : {}),
  }
}

export async function loadAdminCategories(db: ReturnType<typeof useDb>) {
  const { rows } = await db.query<DbCategoryRow & { products_count: string }>(
    `SELECT c.id, c.name, c.slug, c.parent_id, c.created_at,
            COUNT(p.id)::int AS products_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id
     ORDER BY c.name ASC`,
  )

  return rows.map((row) => mapCategory(row, Number(row.products_count)))
}

export async function loadCategoryById(db: ReturnType<typeof useDb>, categoryId: number) {
  const { rows } = await db.query<DbCategoryRow>(
    `SELECT id, name, slug, parent_id, created_at
     FROM categories
     WHERE id = $1`,
    [categoryId],
  )

  if (rows.length === 0) {
    return null
  }

  return mapCategory(rows[0])
}

export async function ensureUniqueSlug(
  db: ReturnType<typeof useDb>,
  slug: string,
  excludeId?: number,
) {
  const params: unknown[] = [slug]
  let sql = 'SELECT id FROM categories WHERE slug = $1'

  if (excludeId) {
    params.push(excludeId)
    sql += ' AND id <> $2'
  }

  const { rows } = await db.query<{ id: number }>(sql, params)
  return rows.length === 0
}

export async function validateParentCategory(
  db: ReturnType<typeof useDb>,
  parentId: number | null,
  categoryId?: number,
) {
  if (parentId === null) {
    return
  }

  if (categoryId && parentId === categoryId) {
    throw createError({ statusCode: 400, message: 'Категория не может быть родителем самой себя' })
  }

  const { rows } = await db.query<{ id: number }>(
    'SELECT id FROM categories WHERE id = $1',
    [parentId],
  )

  if (rows.length === 0) {
    throw createError({ statusCode: 400, message: 'Родительская категория не найдена' })
  }

  if (categoryId) {
    await assertNotDescendant(db, categoryId, parentId)
  }
}

async function assertNotDescendant(
  db: ReturnType<typeof useDb>,
  categoryId: number,
  newParentId: number,
) {
  let currentId: number | null = newParentId

  while (currentId !== null) {
    if (currentId === categoryId) {
      throw createError({
        statusCode: 400,
        message: 'Нельзя переместить категорию внутрь самой себя или её потомков',
      })
    }

    const { rows } = await db.query<{ parent_id: number | null }>(
      'SELECT parent_id FROM categories WHERE id = $1',
      [currentId],
    )

    currentId = rows[0]?.parent_id ?? null
  }
}

export async function assertCategoryCanBeDeleted(db: ReturnType<typeof useDb>, categoryId: number) {
  const { rows: childRows } = await db.query<{ count: string }>(
    'SELECT COUNT(*)::int AS count FROM categories WHERE parent_id = $1',
    [categoryId],
  )

  if (Number(childRows[0]?.count ?? 0) > 0) {
    throw createError({
      statusCode: 400,
      message: 'Нельзя удалить категорию с дочерними категориями',
    })
  }
}

export async function resolveCategorySubtreeIds(
  db: ReturnType<typeof useDb>,
  params: { categoryId?: number; categorySlug?: string },
): Promise<number[]> {
  if (params.categoryId) {
    const { rows } = await db.query<{ id: number }>(
      `WITH RECURSIVE category_tree AS (
         SELECT id FROM categories WHERE id = $1
         UNION ALL
         SELECT c.id
         FROM categories c
         INNER JOIN category_tree ct ON c.parent_id = ct.id
       )
       SELECT id FROM category_tree`,
      [params.categoryId],
    )

    return rows.map((row) => row.id)
  }

  if (params.categorySlug) {
    const { rows } = await db.query<{ id: number }>(
      `WITH RECURSIVE category_tree AS (
         SELECT id FROM categories WHERE slug = $1
         UNION ALL
         SELECT c.id
         FROM categories c
         INNER JOIN category_tree ct ON c.parent_id = ct.id
       )
       SELECT id FROM category_tree`,
      [params.categorySlug],
    )

    return rows.map((row) => row.id)
  }

  return []
}

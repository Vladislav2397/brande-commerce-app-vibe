import { resolveCategorySubtreeIds } from './categories'

interface DbCategory {
  id: number
  name: string
  slug: string
  parent_id: number | null
}

interface DbProductRow {
  id: number
  name: string
  description: string
  price: string
  image_url: string
  stock: number
  category_id: number | null
  has_variants: boolean
  created_at: Date
  updated_at: Date
  category_name?: string | null
  category_slug?: string | null
}

function mapCategory(row: DbCategory | null | undefined) {
  if (!row) return null

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    parent_id: row.parent_id,
  }
}

function mapProductBase(row: DbProductRow) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    image_url: row.image_url,
    stock: row.stock,
    category_id: row.category_id,
    has_variants: row.has_variants,
    created_at: row.created_at.toISOString(),
    updated_at: row.updated_at.toISOString(),
    category: row.category_name
      ? {
          id: row.category_id!,
          name: row.category_name,
          slug: row.category_slug!,
          parent_id: null,
        }
      : null,
  }
}

export async function loadCategories(db: ReturnType<typeof useDb>) {
  const { rows } = await db.query<DbCategory>(
    `SELECT id, name, slug, parent_id
     FROM categories
     ORDER BY name ASC`,
  )

  return rows.map(mapCategory).filter(Boolean)
}

export async function loadProductOptions(db: ReturnType<typeof useDb>, productId: number) {
  const { rows: optionRows } = await db.query<{ id: number; name: string; sort_order: number }>(
    `SELECT id, name, sort_order
     FROM product_options
     WHERE product_id = $1
     ORDER BY sort_order ASC, id ASC`,
    [productId],
  )

  const options = []

  for (const option of optionRows) {
    const { rows: valueRows } = await db.query<{ id: number; value: string; sort_order: number }>(
      `SELECT id, value, sort_order
       FROM product_option_values
       WHERE option_id = $1
       ORDER BY sort_order ASC, id ASC`,
      [option.id],
    )

    options.push({
      id: option.id,
      name: option.name,
      values: valueRows.map((value) => ({
        id: value.id,
        value: value.value,
      })),
    })
  }

  return options
}

export async function loadProductVariants(db: ReturnType<typeof useDb>, productId: number) {
  const { rows: variantRows } = await db.query<{
    id: number
    product_id: number
    sku: string | null
    price: string
    stock: number
    image_url: string
    is_default: boolean
  }>(
    `SELECT id, product_id, sku, price, stock, image_url, is_default
     FROM product_variants
     WHERE product_id = $1
     ORDER BY is_default DESC, id ASC`,
    [productId],
  )

  const variants = []

  for (const variant of variantRows) {
    const { rows: valueRows } = await db.query<{ value: string; sort_order: number }>(
      `SELECT pov.value, po.sort_order
       FROM product_variant_option_values pvov
       JOIN product_option_values pov ON pov.id = pvov.option_value_id
       JOIN product_options po ON po.id = pov.option_id
       WHERE pvov.variant_id = $1
       ORDER BY po.sort_order ASC, pov.sort_order ASC`,
      [variant.id],
    )

    const optionValues = valueRows.map((row) => row.value)

    variants.push({
      id: variant.id,
      product_id: variant.product_id,
      sku: variant.sku || undefined,
      price: Number(variant.price),
      stock: variant.stock,
      image_url: variant.image_url,
      is_default: variant.is_default,
      option_values: optionValues,
      label: optionValues.join(' / '),
    })
  }

  return variants
}

export async function loadProductById(db: ReturnType<typeof useDb>, productId: number, detailed = false) {
  const { rows } = await db.query<DbProductRow>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.id = $1`,
    [productId],
  )

  if (rows.length === 0) {
    return null
  }

  const product = mapProductBase(rows[0])

  if (!detailed) {
    return product
  }

  const [options, variants] = await Promise.all([
    loadProductOptions(db, productId),
    loadProductVariants(db, productId),
  ])

  return {
    ...product,
    options,
    variants,
  }
}

export async function loadProductsList(
  db: ReturnType<typeof useDb>,
  params: { offset: number; limit: number; categoryId?: number; categorySlug?: string },
) {
  const conditions: string[] = []
  const values: unknown[] = []
  let paramIndex = 1

  if (params.categoryId || params.categorySlug) {
    const categoryIds = await resolveCategorySubtreeIds(db, {
      categoryId: params.categoryId,
      categorySlug: params.categorySlug,
    })

    if (categoryIds.length === 0) {
      return { products: [], total: 0 }
    }

    conditions.push(`p.category_id = ANY($${paramIndex++})`)
    values.push(categoryIds)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const { rows: countRows } = await db.query<{ total: string }>(
    `SELECT COUNT(*)::int AS total
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${whereClause}`,
    values,
  )

  values.push(params.limit, params.offset)

  const { rows } = await db.query<DbProductRow>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${whereClause}
     ORDER BY p.created_at DESC
     LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
    values,
  )

  return {
    products: rows.map(mapProductBase),
    total: Number(countRows[0]?.total ?? 0),
  }
}

export async function loadAllProductsForExport(db: ReturnType<typeof useDb>) {
  const { rows } = await db.query<DbProductRow>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ORDER BY p.id ASC`,
  )

  return rows.map(mapProductBase)
}

export async function loadVariantById(db: ReturnType<typeof useDb>, variantId: number) {
  const { rows } = await db.query<{
    id: number
    product_id: number
    sku: string | null
    price: string
    stock: number
    image_url: string
    is_default: boolean
    product_name: string
    product_image_url: string
  }>(
    `SELECT pv.*, p.name AS product_name, p.image_url AS product_image_url
     FROM product_variants pv
     JOIN products p ON p.id = pv.product_id
     WHERE pv.id = $1`,
    [variantId],
  )

  if (rows.length === 0) {
    return null
  }

  const variant = rows[0]
  const { rows: valueRows } = await db.query<{ value: string }>(
    `SELECT pov.value
     FROM product_variant_option_values pvov
     JOIN product_option_values pov ON pov.id = pvov.option_value_id
     JOIN product_options po ON po.id = pov.option_id
     WHERE pvov.variant_id = $1
     ORDER BY po.sort_order ASC, pov.sort_order ASC`,
    [variant.id],
  )

  const optionValues = valueRows.map((row) => row.value)

  return {
    id: variant.id,
    product_id: variant.product_id,
    sku: variant.sku || undefined,
    price: Number(variant.price),
    stock: variant.stock,
    image_url: variant.image_url || variant.product_image_url,
    is_default: variant.is_default,
    product_name: variant.product_name,
    option_values: optionValues,
    label: optionValues.join(' / '),
  }
}

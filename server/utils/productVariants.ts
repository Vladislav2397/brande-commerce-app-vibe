import type { PoolClient } from 'pg'

export interface ProductOptionInput {
  name: string
  values: string[]
}

export interface ProductVariantInput {
  optionValues: string[]
  price: number
  stock: number
  sku?: string
  image_url?: string
  is_default?: boolean
}

export function buildVariantLabel(values: string[]) {
  return values.join(' / ')
}

export async function syncProductAggregates(client: PoolClient, productId: number) {
  const { rows } = await client.query<{ min_price: string | null; total_stock: string | null; count: string }>(
    `SELECT MIN(price) AS min_price, COALESCE(SUM(stock), 0) AS total_stock, COUNT(*)::int AS count
     FROM product_variants
     WHERE product_id = $1`,
    [productId],
  )

  const stats = rows[0]
  const variantCount = Number(stats?.count ?? 0)

  if (variantCount === 0) {
    await client.query('UPDATE products SET has_variants = false WHERE id = $1', [productId])
    return
  }

  await client.query(
    `UPDATE products
     SET has_variants = true,
         price = $1,
         stock = $2,
         updated_at = NOW()
     WHERE id = $3`,
    [Number(stats?.min_price ?? 0), Number(stats?.total_stock ?? 0), productId],
  )
}

export async function replaceProductVariants(
  client: PoolClient,
  productId: number,
  options: ProductOptionInput[],
  variants: ProductVariantInput[],
) {
  await client.query('DELETE FROM product_options WHERE product_id = $1', [productId])

  if (options.length === 0 || variants.length === 0) {
    await client.query('UPDATE products SET has_variants = false WHERE id = $1', [productId])
    return
  }

  const valueIdMap = new Map<string, number>()

  for (const [optionIndex, option] of options.entries()) {
    const { rows: optionRows } = await client.query<{ id: number }>(
      `INSERT INTO product_options (product_id, name, sort_order)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [productId, option.name, optionIndex],
    )

    const optionId = optionRows[0]?.id
    if (!optionId) continue

    for (const [valueIndex, value] of option.values.entries()) {
      const { rows: valueRows } = await client.query<{ id: number }>(
        `INSERT INTO product_option_values (option_id, value, sort_order)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [optionId, value, valueIndex],
      )

      const valueId = valueRows[0]?.id
      if (valueId) {
        valueIdMap.set(`${optionIndex}:${value}`, valueId)
      }
    }
  }

  let defaultSet = false

  for (const variant of variants) {
    if (variant.optionValues.length !== options.length) {
      throw createError({ statusCode: 400, message: 'Variant option values count mismatch' })
    }

    const optionValueIds = variant.optionValues.map((value, index) => {
      const valueId = valueIdMap.get(`${index}:${value}`)
      if (!valueId) {
        throw createError({ statusCode: 400, message: `Unknown option value: ${value}` })
      }
      return valueId
    })

    const isDefault = variant.is_default === true || (!defaultSet && variant.is_default !== false)
    if (isDefault) {
      defaultSet = true
    }

    const { rows: variantRows } = await client.query<{ id: number }>(
      `INSERT INTO product_variants (product_id, sku, price, stock, image_url, is_default)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        productId,
        variant.sku || null,
        variant.price,
        variant.stock,
        variant.image_url || '',
        isDefault,
      ],
    )

    const variantId = variantRows[0]?.id
    if (!variantId) continue

    for (const optionValueId of optionValueIds) {
      await client.query(
        `INSERT INTO product_variant_option_values (variant_id, option_value_id)
         VALUES ($1, $2)`,
        [variantId, optionValueId],
      )
    }
  }

  await syncProductAggregates(client, productId)
}

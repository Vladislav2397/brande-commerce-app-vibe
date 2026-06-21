import type { PoolClient } from 'pg'
import type { ProductExcelRow } from './productExcel'

export interface ProductImportResult {
  created: number
  updated: number
  skipped: number
  errors: Array<{ row: number; message: string }>
}

async function resolveCategoryId(
  client: PoolClient,
  categorySlug: string,
): Promise<number | null> {
  if (!categorySlug) {
    return null
  }

  const { rows } = await client.query<{ id: number }>(
    'SELECT id FROM categories WHERE slug = $1',
    [categorySlug],
  )

  return rows[0]?.id ?? null
}

async function loadExistingProduct(client: PoolClient, productId: number) {
  const { rows } = await client.query<{ id: number; has_variants: boolean }>(
    'SELECT id, has_variants FROM products WHERE id = $1',
    [productId],
  )

  return rows[0] ?? null
}

export async function importProductsFromRows(
  client: PoolClient,
  rows: ProductExcelRow[],
): Promise<ProductImportResult> {
  const result: ProductImportResult = {
    created: 0,
    updated: 0,
    skipped: 0,
    errors: [],
  }

  for (const [index, row] of rows.entries()) {
    const rowNumber = index + 2

    try {
      const categoryId = row.category_slug
        ? await resolveCategoryId(client, row.category_slug)
        : null

      if (row.category_slug && categoryId === null) {
        throw new Error(`Категория "${row.category_slug}" не найдена`)
      }

      if (row.id) {
        const existing = await loadExistingProduct(client, row.id)

        if (!existing) {
          await createSimpleProduct(client, row, categoryId)
          result.created++
          continue
        }

        if (existing.has_variants) {
          await client.query(
            `UPDATE products
             SET name = $1, description = $2, image_url = $3, category_id = $4, updated_at = NOW()
             WHERE id = $5`,
            [row.name, row.description, row.image_url, categoryId, row.id],
          )
          result.updated++
          continue
        }

        await client.query(
          `UPDATE products
           SET name = $1, description = $2, price = $3, image_url = $4, stock = $5,
               category_id = $6, updated_at = NOW()
           WHERE id = $7`,
          [row.name, row.description, row.price, row.image_url, row.stock, categoryId, row.id],
        )
        result.updated++
        continue
      }

      if (row.has_variants) {
        result.skipped++
        result.errors.push({
          row: rowNumber,
          message: 'Создание товаров с вариантами через Excel не поддерживается — используйте форму в админке',
        })
        continue
      }

      await createSimpleProduct(client, row, categoryId)
      result.created++
    } catch (error) {
      result.skipped++
      result.errors.push({
        row: rowNumber,
        message: error instanceof Error ? error.message : 'Неизвестная ошибка',
      })
    }
  }

  return result
}

async function createSimpleProduct(
  client: PoolClient,
  row: ProductExcelRow,
  categoryId: number | null,
) {
  if (row.price <= 0) {
    throw new Error('Цена должна быть больше 0')
  }

  await client.query(
    `INSERT INTO products (name, description, price, image_url, stock, category_id, has_variants)
     VALUES ($1, $2, $3, $4, $5, $6, false)`,
    [row.name, row.description, row.price, row.image_url, row.stock, categoryId],
  )
}

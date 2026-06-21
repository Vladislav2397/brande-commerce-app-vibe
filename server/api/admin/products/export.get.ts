import { handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'
import { loadAllProductsForExport } from '../../../utils/productCatalog'
import { buildProductsTemplateWorkbook, buildProductsWorkbook } from '../../../utils/productExcel'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const query = getQuery(event)
    const isTemplate = query.template === '1' || query.template === 'true'

    if (isTemplate) {
      const buffer = buildProductsTemplateWorkbook()
      setHeader(event, 'Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      setHeader(event, 'Content-Disposition', 'attachment; filename="products-template.xlsx"')
      return buffer
    }

    const db = useDb()
    const products = await loadAllProductsForExport(db)
    const buffer = buildProductsWorkbook(
      products.map((product) => ({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        image_url: product.image_url,
        stock: product.stock,
        category_slug: product.category?.slug ?? '',
        has_variants: product.has_variants,
      })),
    )

    setHeader(event, 'Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    setHeader(event, 'Content-Disposition', 'attachment; filename="products.xlsx"')
    return buffer
  } catch (error) {
    handleApiError(error, 'Failed to export products')
  }
})

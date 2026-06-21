import { handleApiError } from '../../../utils/errors'
import { requireAdmin } from '../../../utils/auth'
import { parseProductsWorkbook } from '../../../utils/productExcel'
import { importProductsFromRows } from '../../../utils/productImport'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)

    const formData = await readMultipartFormData(event)
    const filePart = formData?.find((part) => part.name === 'file')

    if (!filePart?.data?.length) {
      throw createError({ statusCode: 400, message: 'Файл Excel не передан' })
    }

    const filename = filePart.filename?.toLowerCase() ?? ''
    if (!filename.endsWith('.xlsx') && !filename.endsWith('.xls')) {
      throw createError({ statusCode: 400, message: 'Поддерживаются только файлы .xlsx и .xls' })
    }

    const rows = parseProductsWorkbook(Buffer.from(filePart.data))
    const db = useDb()
    const client = await db.connect()

    try {
      await client.query('BEGIN')
      const result = await importProductsFromRows(client, rows)
      await client.query('COMMIT')
      return result
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  } catch (error) {
    handleApiError(error, 'Failed to import products')
  }
})

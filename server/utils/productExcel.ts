import * as XLSX from 'xlsx'

export const PRODUCT_EXCEL_HEADERS = [
  'ID',
  'Название',
  'Описание',
  'Цена',
  'URL изображения',
  'Остаток',
  'Slug категории',
  'Есть варианты',
] as const

export interface ProductExcelRow {
  id?: number
  name: string
  description: string
  price: number
  image_url: string
  stock: number
  category_slug: string
  has_variants?: boolean
}

export interface ProductExportRow {
  id: number
  name: string
  description: string
  price: number
  image_url: string
  stock: number
  category_slug: string
  has_variants: boolean
}

function getCellValue(row: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = row[key]
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      return value
    }
  }
  return undefined
}

function parseNumber(value: unknown, fieldName: string, rowNumber: number) {
  const parsed = Number(String(value).replace(',', '.').trim())
  if (Number.isNaN(parsed)) {
    throw new Error(`Строка ${rowNumber}: некорректное значение "${fieldName}"`)
  }
  return parsed
}

function parseOptionalId(value: unknown) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return undefined
  }

  const parsed = Number(String(value).trim())
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return undefined
  }

  return parsed
}

export function buildProductsWorkbook(products: ProductExportRow[]) {
  const rows = products.map((product) => ({
    ID: product.id,
    'Название': product.name,
    'Описание': product.description,
    'Цена': product.price,
    'URL изображения': product.image_url,
    'Остаток': product.stock,
    'Slug категории': product.category_slug,
    'Есть варианты': product.has_variants ? 'да' : 'нет',
  }))

  const worksheet = XLSX.utils.json_to_sheet(rows, { header: [...PRODUCT_EXCEL_HEADERS] })
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Товары')

  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer
}

export function buildProductsTemplateWorkbook() {
  const worksheet = XLSX.utils.aoa_to_sheet([
    [...PRODUCT_EXCEL_HEADERS],
    ['', 'Пример товара', 'Описание товара', 1999, 'https://example.com/image.jpg', 10, 'electronics', 'нет'],
  ])
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Товары')

  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer
}

export function parseProductsWorkbook(buffer: Buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' })
  const sheetName = workbook.SheetNames[0]

  if (!sheetName) {
    throw new Error('Файл Excel пуст')
  }

  const sheet = workbook.Sheets[sheetName]
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
  const rows: ProductExcelRow[] = []

  rawRows.forEach((row, index) => {
    const rowNumber = index + 2
    const name = String(getCellValue(row, ['Название', 'name', 'Name']) ?? '').trim()

    if (!name) {
      return
    }

    const id = parseOptionalId(getCellValue(row, ['ID', 'id', 'Id']))
    const description = String(getCellValue(row, ['Описание', 'description', 'Description']) ?? '').trim()
    const price = parseNumber(getCellValue(row, ['Цена', 'price', 'Price']) ?? 0, 'Цена', rowNumber)
    const stock = parseNumber(getCellValue(row, ['Остаток', 'stock', 'Stock']) ?? 0, 'Остаток', rowNumber)
    const imageUrl = String(getCellValue(row, ['URL изображения', 'image_url', 'Image URL']) ?? '').trim()
    const categorySlug = String(getCellValue(row, ['Slug категории', 'category_slug', 'Category slug']) ?? '').trim()
    const hasVariantsRaw = String(getCellValue(row, ['Есть варианты', 'has_variants']) ?? '').trim().toLowerCase()

    if (price < 0) {
      throw new Error(`Строка ${rowNumber}: цена не может быть отрицательной`)
    }

    if (stock < 0) {
      throw new Error(`Строка ${rowNumber}: остаток не может быть отрицательным`)
    }

    if (imageUrl && !/^https?:\/\/.+/i.test(imageUrl) && imageUrl !== '') {
      throw new Error(`Строка ${rowNumber}: некорректный URL изображения`)
    }

    rows.push({
      id,
      name,
      description,
      price,
      image_url: imageUrl,
      stock: Math.trunc(stock),
      category_slug: categorySlug,
      has_variants: hasVariantsRaw === 'да' || hasVariantsRaw === 'yes' || hasVariantsRaw === 'true' || hasVariantsRaw === '1',
    })
  })

  if (rows.length === 0) {
    throw new Error('В файле нет строк с названием товара')
  }

  return rows
}

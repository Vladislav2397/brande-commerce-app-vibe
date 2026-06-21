import type { ZodError } from 'zod'

/** Форматирует ошибки Zod в читаемое сообщение */
export function formatZodError(error: ZodError): string {
  return error.issues.map((issue) => issue.message).join(', ')
}

/** Оборачивает неизвестную ошибку в H3Error */
export function handleApiError(error: unknown, fallbackMessage = 'Internal server error'): never {
  if (error && typeof error === 'object' && 'statusCode' in error) {
    throw error
  }

  console.error(error)

  throw createError({
    statusCode: 500,
    message: fallbackMessage,
  })
}

import type { H3Event } from 'h3'

export interface PaginationParams {
  offset: number
  limit: number
}

export interface PaginationMeta extends PaginationParams {
  total: number
}

/** Парсит offset и limit из query-параметров запроса */
export function getPaginationParams(
  event: H3Event,
  defaultLimit: number,
  maxLimit = 100,
): PaginationParams {
  const query = getQuery(event)
  const offset = Math.max(0, Number(query.offset) || 0)
  const rawLimit = Number(query.limit) || defaultLimit
  const limit = Math.min(Math.max(1, rawLimit), maxLimit)

  return { offset, limit }
}

export function buildPaginationMeta(
  offset: number,
  limit: number,
  total: number,
): PaginationMeta {
  return { offset, limit, total }
}

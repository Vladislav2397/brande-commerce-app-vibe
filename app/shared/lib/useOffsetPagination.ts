import type { PaginationMeta } from '@shared/types'

export function useOffsetPagination(defaultLimit: number) {
  const route = useRoute()
  const router = useRouter()

  const offset = computed(() => {
    const value = Number(route.query.offset)
    return Number.isFinite(value) && value > 0 ? value : 0
  })

  const limit = defaultLimit

  const query = computed(() => ({
    offset: offset.value,
    limit,
  }))

  const currentPage = computed(() => Math.floor(offset.value / limit) + 1)

  function totalPages(total: number) {
    return Math.max(1, Math.ceil(total / limit))
  }

  function setOffset(nextOffset: number) {
    const normalized = Math.max(0, nextOffset)

    router.push({
      query: {
        ...route.query,
        offset: normalized > 0 ? String(normalized) : undefined,
      },
    })
  }

  function goToPage(page: number, total: number) {
    const maxPage = totalPages(total)
    const safePage = Math.min(Math.max(1, page), maxPage)
    setOffset((safePage - 1) * limit)
  }

  function goPrev(total: number) {
    if (offset.value <= 0) return
    setOffset(offset.value - limit)
  }

  function goNext(total: number) {
    if (offset.value + limit >= total) return
    setOffset(offset.value + limit)
  }

  function rangeLabel(pagination?: PaginationMeta) {
    if (!pagination || pagination.total === 0) return '0 из 0'

    const from = pagination.offset + 1
    const to = Math.min(pagination.offset + pagination.limit, pagination.total)

    return `${from}–${to} из ${pagination.total}`
  }

  return {
    offset,
    limit,
    query,
    currentPage,
    totalPages,
    setOffset,
    goToPage,
    goPrev,
    goNext,
    rangeLabel,
  }
}

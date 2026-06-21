import type { LocationQuery } from 'vue-router'

export type AdminOrdersSortBy = 'date' | 'status'
export type AdminOrdersSortOrder = 'asc' | 'desc'
export type AdminOrdersSortState = 'none' | AdminOrdersSortOrder

function cleanQuery(query: LocationQuery): LocationQuery {
  const next: LocationQuery = {}

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      next[key] = value
    }
  }

  return next
}

export function useAdminOrdersQuery(pageSize: number) {
  const route = useRoute()
  const router = useRouter()

  const offset = computed(() => {
    const value = Number(route.query.offset)
    return Number.isFinite(value) && value > 0 ? value : 0
  })

  const sortBy = computed<AdminOrdersSortBy>(() =>
    route.query.sortBy === 'status' ? 'status' : 'date',
  )

  const sortOrder = computed<AdminOrdersSortOrder>(() =>
    route.query.sortOrder === 'asc' ? 'asc' : 'desc',
  )

  const hasExplicitSort = computed(() =>
    route.query.sortBy !== undefined || route.query.sortOrder !== undefined,
  )

  function getSortState(column: AdminOrdersSortBy): AdminOrdersSortState {
    if (!hasExplicitSort.value) {
      return 'none'
    }

    if (route.query.sortBy === 'status') {
      return column === 'status' ? sortOrder.value : 'none'
    }

    if (route.query.sortBy === 'date' || route.query.sortBy === undefined) {
      return column === 'date' ? sortOrder.value : 'none'
    }

    return 'none'
  }

  function toggleSort(column: AdminOrdersSortBy) {
    const current = getSortState(column)

    if (current === 'none') {
      updateQuery({
        sortBy: column,
        sortOrder: 'asc',
      })
      return
    }

    if (current === 'asc') {
      updateQuery({
        sortBy: column,
        sortOrder: 'desc',
      })
      return
    }

    updateQuery({
      sortBy: undefined,
      sortOrder: undefined,
    })
  }

  const statusFilter = computed(() =>
    typeof route.query.status === 'string' ? route.query.status : '',
  )

  const userIdFilter = computed(() => {
    const value = Number(route.query.userId)
    return Number.isFinite(value) && value > 0 ? String(value) : ''
  })

  const dateFrom = computed(() =>
    typeof route.query.dateFrom === 'string' ? route.query.dateFrom : '',
  )

  const dateTo = computed(() =>
    typeof route.query.dateTo === 'string' ? route.query.dateTo : '',
  )

  const hasActiveFilters = computed(() =>
    Boolean(statusFilter.value || userIdFilter.value || dateFrom.value || dateTo.value),
  )

  const apiQuery = computed(() => ({
    offset: offset.value,
    limit: pageSize,
    sortBy: sortBy.value,
    sortOrder: sortOrder.value,
    ...(statusFilter.value ? { status: statusFilter.value } : {}),
    ...(userIdFilter.value ? { userId: userIdFilter.value } : {}),
    ...(dateFrom.value ? { dateFrom: dateFrom.value } : {}),
    ...(dateTo.value ? { dateTo: dateTo.value } : {}),
  }))

  function updateQuery(updates: Record<string, string | undefined>) {
    router.push({
      query: cleanQuery({
        ...route.query,
        ...updates,
        offset: undefined,
      }),
    })
  }

  function resetFilters() {
    router.push({
      query: cleanQuery({
        sortBy: route.query.sortBy,
        sortOrder: route.query.sortOrder,
        offset: route.query.offset,
      }),
    })
  }

  function goPrev(total: number) {
    if (offset.value <= 0) return

    router.push({
      query: cleanQuery({
        ...route.query,
        offset: offset.value - pageSize > 0 ? String(offset.value - pageSize) : undefined,
      }),
    })
  }

  function goNext(total: number) {
    if (offset.value + pageSize >= total) return

    router.push({
      query: cleanQuery({
        ...route.query,
        offset: String(offset.value + pageSize),
      }),
    })
  }

  return {
    apiQuery,
    sortBy,
    sortOrder,
    statusFilter,
    userIdFilter,
    dateFrom,
    dateTo,
    hasActiveFilters,
    getSortState,
    toggleSort,
    updateQuery,
    resetFilters,
    goPrev,
    goNext,
  }
}

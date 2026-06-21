import type { Order } from '@shared/types'

const READ_IDS_KEY = 'admin-orders-read-ids'
const POLL_INTERVAL_MS = 30_000

function readReadIds(): number[] {
  if (!import.meta.client) {
    return []
  }

  try {
    const raw = localStorage.getItem(READ_IDS_KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed)
      ? parsed.filter((id): id is number => Number.isInteger(id) && id > 0)
      : []
  } catch {
    return []
  }
}

export function useAdminNewOrdersBadge() {
  const route = useRoute()
  const readOrderIds = useState<number[]>('admin-orders-read-ids', readReadIds)
  const count = useState('admin-new-orders-count', () => 0)
  const initialized = useState('admin-new-orders-badge-init', () => false)

  function isOrderUnread(order: Pick<Order, 'id' | 'status'>) {
    return order.status === 'pending' && !readOrderIds.value.includes(order.id)
  }

  function markOrderAsRead(orderId: number) {
    if (!import.meta.client) {
      return
    }

    if (readOrderIds.value.includes(orderId)) {
      return
    }

    readOrderIds.value = [...readOrderIds.value, orderId]
    localStorage.setItem(READ_IDS_KEY, JSON.stringify(readOrderIds.value))
    refreshCount()
  }

  async function refreshCount() {
    if (!import.meta.client) {
      return
    }

    try {
      const query = readOrderIds.value.length
        ? { excludeIds: readOrderIds.value.join(',') }
        : undefined
      const data = await $fetch<{ count: number }>('/api/admin/orders/new-count', { query })
      count.value = data.count
    } catch {
      count.value = 0
    }
  }

  if (import.meta.client && !initialized.value) {
    initialized.value = true

    onMounted(() => {
      refreshCount()

      const intervalId = window.setInterval(refreshCount, POLL_INTERVAL_MS)

      onUnmounted(() => {
        window.clearInterval(intervalId)
      })
    })

    watch(
      () => route.path,
      (path) => {
        if (path.startsWith('/admin')) {
          refreshCount()
        }
      },
    )
  }

  return {
    count,
    readOrderIds,
    isOrderUnread,
    markOrderAsRead,
    refreshCount,
  }
}

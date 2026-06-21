const LAST_SEEN_KEY = 'admin-orders-last-seen-at'
const POLL_INTERVAL_MS = 30_000

function readLastSeenAt(): string | null {
  if (!import.meta.client) {
    return null
  }

  return localStorage.getItem(LAST_SEEN_KEY)
}

export function useAdminNewOrdersBadge() {
  const route = useRoute()
  const lastSeenAt = useState<string | null>('admin-orders-last-seen-at', readLastSeenAt)
  const count = useState('admin-new-orders-count', () => 0)
  const initialized = useState('admin-new-orders-badge-init', () => false)

  async function refreshCount() {
    if (!import.meta.client) {
      return
    }

    if (route.path.startsWith('/admin/orders')) {
      count.value = 0
      return
    }

    try {
      const query = lastSeenAt.value ? { since: lastSeenAt.value } : undefined
      const data = await $fetch<{ count: number }>('/api/admin/orders/new-count', { query })
      count.value = data.count
    } catch {
      count.value = 0
    }
  }

  function markOrdersAsSeen() {
    if (!import.meta.client) {
      return
    }

    const now = new Date().toISOString()
    lastSeenAt.value = now
    localStorage.setItem(LAST_SEEN_KEY, now)
    count.value = 0
  }

  if (import.meta.client && !initialized.value) {
    initialized.value = true

    onMounted(() => {
      if (route.path.startsWith('/admin/orders')) {
        markOrdersAsSeen()
      } else {
        refreshCount()
      }

      const intervalId = window.setInterval(refreshCount, POLL_INTERVAL_MS)

      onUnmounted(() => {
        window.clearInterval(intervalId)
      })
    })

    watch(
      () => route.path,
      (path) => {
        if (path.startsWith('/admin/orders')) {
          markOrdersAsSeen()
        } else if (path.startsWith('/admin')) {
          refreshCount()
        }
      },
    )
  }

  return {
    count,
    markOrdersAsSeen,
    refreshCount,
  }
}

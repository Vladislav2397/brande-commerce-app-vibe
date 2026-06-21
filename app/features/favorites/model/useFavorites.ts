import type { User } from '@shared/types'
import {
  addFavorite as apiAddFavorite,
  fetchFavoriteIds,
  removeFavorite as apiRemoveFavorite,
} from '@shared/api'

export function useFavorites() {
  const user = useState<User | null>('auth-user', () => null)
  const favoriteIds = useState<number[]>('favorite-ids', () => [])
  const initialized = useState('favorites-initialized', () => false)
  const loading = useState('favorites-loading', () => false)

  const isAuthenticated = computed(() => !!user.value)

  async function fetchFavorites() {
    if (!isAuthenticated.value) {
      favoriteIds.value = []
      initialized.value = true
      return
    }

    loading.value = true
    try {
      if (import.meta.server) {
        const requestFetch = useRequestFetch()
        const data = await requestFetch<{ productIds: number[] }>('/api/favorites/ids')
        favoriteIds.value = data.productIds
      } else {
        const { productIds } = await fetchFavoriteIds()
        favoriteIds.value = productIds
      }
    } catch {
      favoriteIds.value = []
    } finally {
      loading.value = false
      initialized.value = true
    }
  }

  function isFavorite(productId: number) {
    return favoriteIds.value.includes(productId)
  }

  async function addFavorite(productId: number) {
    if (!isAuthenticated.value) {
      return { success: false, message: 'Требуется авторизация' }
    }

    if (isFavorite(productId)) {
      return { success: true }
    }

    try {
      await apiAddFavorite(productId)
      favoriteIds.value = [productId, ...favoriteIds.value]
      return { success: true }
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } }
      return { success: false, message: err.data?.message || 'Не удалось добавить в избранное' }
    }
  }

  async function removeFavorite(productId: number) {
    if (!isFavorite(productId)) {
      return { success: true }
    }

    try {
      await apiRemoveFavorite(productId)
      favoriteIds.value = favoriteIds.value.filter((id) => id !== productId)
      return { success: true }
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } }
      return { success: false, message: err.data?.message || 'Не удалось удалить из избранного' }
    }
  }

  async function toggleFavorite(productId: number) {
    if (isFavorite(productId)) {
      return removeFavorite(productId)
    }
    return addFavorite(productId)
  }

  function clearFavorites() {
    favoriteIds.value = []
    initialized.value = false
  }

  const count = computed(() => favoriteIds.value.length)

  return {
    favoriteIds,
    initialized,
    loading,
    count,
    isAuthenticated,
    isFavorite,
    fetchFavorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    clearFavorites,
  }
}

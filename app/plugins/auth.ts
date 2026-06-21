import { useAuth } from '@features/auth/model/useAuth'
import { useFavorites } from '@features/favorites/model/useFavorites'

export default defineNuxtPlugin(async () => {
  const { fetchUser, initialized, isAuthenticated } = useAuth()
  const { fetchFavorites, clearFavorites } = useFavorites()

  if (!initialized.value) {
    await fetchUser()
  }

  if (isAuthenticated.value) {
    await fetchFavorites()
  } else {
    clearFavorites()
  }
})

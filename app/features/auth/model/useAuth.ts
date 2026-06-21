import type { User } from '@shared/types'
import { fetchMe, login as apiLogin, register as apiRegister, logout as apiLogout } from '@shared/api'
import { useFavorites } from '@features/favorites/model/useFavorites'

let fetchPromise: Promise<void> | null = null

export function useAuth() {
  const user = useState<User | null>('auth-user', () => null)
  const loading = useState('auth-loading', () => false)
  const initialized = useState('auth-initialized', () => false)

  async function fetchUser() {
    if (initialized.value) return
    if (fetchPromise) return fetchPromise

    fetchPromise = (async () => {
      loading.value = true
      try {
        if (import.meta.server) {
          const requestFetch = useRequestFetch()
          const data = await requestFetch<{ user: User | null }>('/api/auth/me')
          user.value = data.user
        } else {
          const { user: fetchedUser } = await fetchMe()
          user.value = fetchedUser
        }
      } catch {
        user.value = null
      } finally {
        loading.value = false
        initialized.value = true
        fetchPromise = null
      }
    })()

    return fetchPromise
  }

  async function login(email: string, password: string) {
    const { user: loggedInUser } = await apiLogin(email, password)
    user.value = loggedInUser
    initialized.value = true
    const { fetchFavorites } = useFavorites()
    await fetchFavorites()
    return loggedInUser
  }

  async function register(name: string, email: string, password: string) {
    const { user: registeredUser } = await apiRegister(name, email, password)
    user.value = registeredUser
    initialized.value = true
    const { fetchFavorites } = useFavorites()
    await fetchFavorites()
    return registeredUser
  }

  async function logout() {
    await apiLogout()
    user.value = null
    initialized.value = true
    const { clearFavorites } = useFavorites()
    clearFavorites()
  }

  const isAuthenticated = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  return {
    user,
    loading,
    initialized,
    isAuthenticated,
    isAdmin,
    fetchUser,
    login,
    register,
    logout,
  }
}

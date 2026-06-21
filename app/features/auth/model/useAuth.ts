import type { User } from '@shared/types'
import { fetchMe, login as apiLogin, register as apiRegister, logout as apiLogout } from '@shared/api'

export function useAuth() {
  const user = useState<User | null>('auth-user', () => null)
  const loading = useState('auth-loading', () => false)
  const initialized = useState('auth-initialized', () => false)

  async function fetchUser() {
    loading.value = true
    try {
      const { user: fetchedUser } = await fetchMe()
      user.value = fetchedUser
    } catch {
      user.value = null
    } finally {
      loading.value = false
      initialized.value = true
    }
  }

  async function login(email: string, password: string) {
    const { user: loggedInUser } = await apiLogin(email, password)
    user.value = loggedInUser
    return loggedInUser
  }

  async function register(email: string, password: string) {
    const { user: registeredUser } = await apiRegister(email, password)
    user.value = registeredUser
    return registeredUser
  }

  async function logout() {
    await apiLogout()
    user.value = null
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

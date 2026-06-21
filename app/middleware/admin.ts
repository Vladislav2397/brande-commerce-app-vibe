import { useAuth } from '@features/auth/model/useAuth'

export default defineNuxtRouteMiddleware(async () => {
  const { isAdmin, initialized, fetchUser } = useAuth()

  if (!initialized.value) {
    await fetchUser()
  }

  if (!isAdmin.value) {
    return navigateTo('/login')
  }
})

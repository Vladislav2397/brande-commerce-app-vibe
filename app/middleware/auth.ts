import { useAuth } from '@features/auth/model/useAuth'

export default defineNuxtRouteMiddleware(async (to) => {
  const { isAuthenticated, initialized, fetchUser } = useAuth()

  if (!initialized.value) {
    await fetchUser()
  }

  if (!isAuthenticated.value) {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath },
    })
  }
})

import { useAuth } from '@features/auth/model/useAuth'

export default defineNuxtPlugin(async () => {
  const { fetchUser, initialized } = useAuth()

  if (!initialized.value) {
    await fetchUser()
  }
})

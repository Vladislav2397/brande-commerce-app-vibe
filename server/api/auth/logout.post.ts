import { handleApiError } from '../../utils/errors'
import { destroySession } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    await destroySession(event)
    return { success: true }
  } catch (error) {
    handleApiError(error, 'Logout failed')
  }
})

import { handleApiError } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    const user = await getCurrentUser(event)
    return { user }
  } catch (error) {
    handleApiError(error, 'Failed to get current user')
  }
})

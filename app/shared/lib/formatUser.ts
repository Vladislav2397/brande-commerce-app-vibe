/** Отображаемое имя пользователя с fallback на email */
export function formatUserDisplay(user: { name?: string; email: string }): string {
  const trimmedName = user.name?.trim()
  return trimmedName || user.email
}

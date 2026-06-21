/** Безопасный внутренний путь для редиректа после логина */
export function getSafeRedirectPath(redirect: unknown, fallback = '/'): string {
  if (typeof redirect !== 'string' || !redirect.startsWith('/') || redirect.startsWith('//')) {
    return fallback
  }

  return redirect
}

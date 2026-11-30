export function safeRedirect(value: unknown): string {
  const redirect = typeof value === 'string' ? value : undefined

  if (!redirect) return '/overview'

  try {
    const url = new URL(redirect, 'http://localhost')

    if (
      url.origin !== 'http://localhost' ||
      !url.pathname.startsWith('/') ||
      url.pathname.startsWith('//') ||
      url.pathname === '/login'
    ) {
      return '/console/overview'
    }

    return url.pathname + url.search
  } catch {
    return '/console/overview'
  }
}

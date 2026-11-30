const DEFAULT_REDIRECT = '/console/overview'

/**
 * Only allows same-origin paths inside the console (never the login page itself),
 * so ?redirect= can't be used for open redirects.
 */
export function safeRedirect(value: unknown): string {
  const redirect = Array.isArray(value) ? value[0] : value

  if (typeof redirect !== 'string' || !redirect) return DEFAULT_REDIRECT

  try {
    const url = new URL(redirect, 'http://localhost')
    const inConsole = url.pathname === '/console' || url.pathname.startsWith('/console/')

    if (
      url.origin !== 'http://localhost' ||
      !inConsole ||
      url.pathname === '/console/login'
    ) {
      return DEFAULT_REDIRECT
    }

    return url.pathname + url.search
  } catch {
    return DEFAULT_REDIRECT
  }
}

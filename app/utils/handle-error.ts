export function handleError(
  e: unknown,
  fallback = 'Something went wrong',
): string {
  console.error(e)

  if (e && typeof e === 'object' && 'data' in e) {
    const data = (e as { data?: { message?: string } }).data

    if (data?.message) {
      return data.message
    }
  }

  if (e instanceof Error) {
    return e.message
  }

  return fallback
}
import { blob } from 'hub:blob'

/**
 * Serves uploaded media from the blob store (R2 in production) at /media/<pathname>.
 * Pathnames contain a random suffix, so responses can be cached immutably.
 */
export default defineEventHandler(async (event) => {
  const pathname = getRouterParam(event, 'pathname')

  if (!pathname || pathname.includes('..') || !pathname.startsWith('uploads/')) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }

  setResponseHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
  setResponseHeader(event, 'X-Content-Type-Options', 'nosniff')

  // Uploaded SVGs may contain script: keep them inert if opened directly.
  if (pathname.endsWith('.svg')) {
    setResponseHeader(event, 'Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox")
  }

  return blob.serve(event, pathname)
})

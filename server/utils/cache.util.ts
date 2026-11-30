import type { H3Event } from 'h3'

/** Short CDN cache for public read endpoints (Vercel edge honours s-maxage). */
export function setPublicCache(event: H3Event, seconds = 60) {
  setResponseHeader(event, 'Cache-Control', `public, s-maxage=${seconds}, stale-while-revalidate=${seconds * 5}`)
}

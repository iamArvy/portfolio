import { and, count, desc, eq, like, not, or, sql, type SQL } from 'drizzle-orm'
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core'
import { blob } from 'hub:blob'
import { db } from '@nuxthub/db'
import { blog, mediaAssets, projects, siteSettings } from '~~/server/db/schema'
import { BadRequestException, ConflictException, NotFoundException, ValidationException } from '~~/server/utils/exceptions'
import { likeAny, offsetOf } from '~~/server/utils/console.util'
import { generateSlug } from '~~/server/utils/slug.util'
import { recordActivity } from '~~/server/utils/activity.util'
import { MEDIA_ALLOWED_TYPES, MEDIA_MAX_BYTES } from '~~/shared/constants/console'
import type { MediaListQuery } from '~~/shared/schemas'
import type { MediaAsset, Paginated } from '~~/shared/types/console'

type MediaRow = typeof mediaAssets.$inferSelect

/** Public URL of an asset (served by server/routes/media/[...pathname].get.ts). */
export const mediaUrl = (pathname: string) => `/media/${pathname}`

const toDto = (row: MediaRow): MediaAsset => ({
  id: row.id,
  filename: row.filename,
  url: mediaUrl(row.pathname),
  mimeType: row.mimeType,
  size: row.size,
  width: row.width ?? null,
  height: row.height ?? null,
  alt: row.alt,
  createdAt: row.createdAt.toISOString()
})

const EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf'
}

/** Verifies the file's real signature matches its declared type (SVG is text, so it is checked loosely). */
function matchesSignature(type: string, bytes: Uint8Array) {
  const startsWith = (...values: number[]) => values.every((value, index) => bytes[index] === value)
  const ascii = (start: number, length: number) => String.fromCharCode(...bytes.slice(start, start + length))

  switch (type) {
    case 'image/png': return startsWith(0x89, 0x50, 0x4e, 0x47)
    case 'image/jpeg': return startsWith(0xff, 0xd8, 0xff)
    case 'image/gif': return ascii(0, 3) === 'GIF'
    case 'image/webp': return ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP'
    case 'image/avif': return ascii(4, 4) === 'ftyp'
    case 'application/pdf': return ascii(0, 4) === '%PDF'
    case 'image/svg+xml': return new TextDecoder().decode(bytes.slice(0, 512)).toLowerCase().includes('<svg')
    default: return false
  }
}

interface UploadInput {
  filename: string
  type: string
  data: Uint8Array
  alt?: string
  width?: number
  height?: number
}

class MediaService {
  async list(query: MediaListQuery): Promise<Paginated<MediaAsset>> {
    const conditions: (SQL | undefined)[] = []

    if (query.type === 'image') conditions.push(like(mediaAssets.mimeType, 'image/%'))
    if (query.type === 'document') conditions.push(not(like(mediaAssets.mimeType, 'image/%')))
    if (query.search) conditions.push(likeAny([mediaAssets.filename, mediaAssets.alt], query.search))

    const where = conditions.length ? and(...conditions) : undefined

    const [totalRow] = await db.select({ value: count() }).from(mediaAssets).where(where)
    const rows = await db
      .select()
      .from(mediaAssets)
      .where(where)
      .orderBy(desc(mediaAssets.createdAt))
      .limit(query.pageSize)
      .offset(offsetOf(query.page, query.pageSize))

    return { items: rows.map(toDto), total: totalRow?.value ?? 0, page: query.page, pageSize: query.pageSize }
  }

  async all(): Promise<MediaAsset[]> {
    const rows = await db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt))
    return rows.map(toDto)
  }

  async upload(input: UploadInput): Promise<MediaAsset> {
    const type = input.type.toLowerCase()

    if (!(MEDIA_ALLOWED_TYPES as readonly string[]).includes(type)) {
      throw new ValidationException('Unsupported file type', [
        { path: 'file', message: 'Upload a PNG, JPEG, WebP, GIF, AVIF, SVG or PDF file' }
      ])
    }
    if (input.data.byteLength === 0) throw new BadRequestException('The file is empty')
    if (input.data.byteLength > MEDIA_MAX_BYTES) {
      throw new ValidationException('File too large', [
        { path: 'file', message: `Files can be at most ${MEDIA_MAX_BYTES / 1024 / 1024} MB` }
      ])
    }
    if (!matchesSignature(type, input.data)) {
      throw new ValidationException('File content does not match its type', [
        { path: 'file', message: 'The file contents do not match the declared file type' }
      ])
    }

    const extension = EXTENSIONS[type]!
    const stem = generateSlug(input.filename.replace(/\.[^.]+$/, '')) || 'file'
    const now = new Date()
    const pathname = `uploads/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${stem}-${crypto.randomUUID().slice(0, 8)}.${extension}`

    await blob.put(pathname, new Blob([input.data as BlobPart], { type }), {
      contentType: type,
      addRandomSuffix: false
    })

    const [row] = await db.insert(mediaAssets).values({
      pathname,
      filename: input.filename,
      mimeType: type,
      size: input.data.byteLength,
      width: type.startsWith('image/') ? (input.width ?? null) : null,
      height: type.startsWith('image/') ? (input.height ?? null) : null,
      alt: input.alt ?? ''
    }).returning()

    await recordActivity({
      type: 'media.uploaded',
      entityType: 'media',
      entityId: row!.id,
      description: `Uploaded "${row!.filename}"`,
      link: '/console/media'
    })

    return toDto(row!)
  }

  async update(id: string, input: { alt?: string; filename?: string }): Promise<MediaAsset> {
    await this.requireRow(id)

    await db
      .update(mediaAssets)
      .set({
        ...(input.alt !== undefined ? { alt: input.alt } : {}),
        ...(input.filename !== undefined ? { filename: input.filename } : {}),
        updatedAt: new Date()
      })
      .where(eq(mediaAssets.id, id))

    return toDto(await this.requireRow(id))
  }

  /** Where an asset URL is referenced: projects, posts and site settings. */
  async usage(id: string): Promise<{ kind: string; label: string; link: string }[]> {
    const row = await this.requireRow(id)
    return await this.usageOfUrl(mediaUrl(row.pathname))
  }

  async remove(id: string, options: { force?: boolean } = {}) {
    const row = await this.requireRow(id)
    const usage = await this.usageOfUrl(mediaUrl(row.pathname))

    if (usage.length > 0 && !options.force) {
      throw new ConflictException(
        `"${row.filename}" is used in ${usage.length} place${usage.length === 1 ? '' : 's'}. Remove it from them first, or delete anyway.`
      )
    }

    try {
      await blob.del(row.pathname)
    } catch (error) {
      console.warn('[media] could not delete blob, removing record anyway', error)
    }

    await db.delete(mediaAssets).where(eq(mediaAssets.id, id))

    await recordActivity({
      type: 'media.deleted',
      entityType: 'media',
      entityId: null,
      description: `Deleted "${row.filename}"`,
      link: '/console/media'
    })
  }

  private async usageOfUrl(url: string) {
    const contains = (column: SQLiteColumn) => sql`instr(${column}, ${url}) > 0`

    const [projectRows, postRows, settingRows] = await Promise.all([
      db.select({ id: projects.id, name: projects.name }).from(projects).where(
        or(eq(projects.image, url), contains(projects.gallery), contains(projects.content))
      ),
      db.select({ id: blog.id, name: blog.name }).from(blog).where(
        or(eq(blog.image, url), contains(blog.content))
      ),
      db.select({ section: siteSettings.section }).from(siteSettings).where(contains(siteSettings.value))
    ])

    return [
      ...projectRows.map((row) => ({ kind: 'Project', label: row.name, link: `/console/projects/${row.id}` })),
      ...postRows.map((row) => ({ kind: 'Post', label: row.name, link: `/console/blog/${row.id}` })),
      ...settingRows.map((row) => ({ kind: 'Settings', label: row.section, link: `/console/website?tab=${row.section}` }))
    ]
  }

  private async requireRow(id: string): Promise<MediaRow> {
    const [row] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1)
    if (!row) throw new NotFoundException('Media asset not found')
    return row
  }
}

export const mediaService = new MediaService()

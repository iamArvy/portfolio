
import { eq, inArray } from 'drizzle-orm'
import { BaseRepository } from '../shared'
import { blog } from '~~/server/db/schema'


class BlogRepository extends BaseRepository<typeof blog> {
  constructor() {
    super(blog, blog.id)
  }

  async findBySlug(slug: string) {
    const [post] = await this.db
      .select()
      .from(blog)
      .where(eq(blog.slug, slug))
      .limit(1)

    return post ?? null
  }

  async findByIds(ids: string[]) {
    if (!ids.length) return []

    return await this.db
      .select()
      .from(blog)
      .where(inArray(blog.id, ids))
  }  
}

export const blogRepository = new BlogRepository()

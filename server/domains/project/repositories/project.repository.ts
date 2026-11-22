
import { eq } from 'drizzle-orm'
import { BaseRepository } from '../../shared'
import { projects } from '~~/server/db/schema'


class ProjectRepository extends BaseRepository<typeof projects> {
  constructor() {
    super(projects, projects.id)
  }

  async findBySlug(slug: string) {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1)

    return project ?? null
  }

  async findFeatured() {
    return this.db
      .select()
      .from(projects)
      .where(eq(projects.featured, true))
  }
}

export const projectRepository = new ProjectRepository()

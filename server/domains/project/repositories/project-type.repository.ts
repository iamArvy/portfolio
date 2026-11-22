
import { eq } from 'drizzle-orm'
import { BaseRepository } from '../../shared'
import { projectTypes } from '~~/server/db/schema'


class ProjectTypeRepository extends BaseRepository<typeof projectTypes> {
  constructor() {
    super(projectTypes, projectTypes.id)
  }

  async findBySlug(slug: string) {
    const [projectType] = await this.db
      .select()
      .from(projectTypes)
      .where(eq(projectTypes.slug, slug))
      .limit(1)

    return projectType ?? null
  }

}

export const projectTypeRepository = new ProjectTypeRepository()

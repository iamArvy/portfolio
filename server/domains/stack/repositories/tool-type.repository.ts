import { BaseSlugRepository } from '../../shared'
import { stackToolCategory } from '~~/server/db/schema'


class StackToolCategoryRepository extends BaseSlugRepository<typeof stackToolCategory> {
  constructor() {
    super(stackToolCategory, stackToolCategory.id, stackToolCategory.slug)
  }
}

export const stackToolCategoryRepository = new StackToolCategoryRepository()

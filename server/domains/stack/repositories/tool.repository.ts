import { BaseSlugRepository } from '../../shared'
import { stack } from '~~/server/db/schema'


class StackToolRepository extends BaseSlugRepository<typeof stack> {
  constructor() {
    super(stack, stack.id, stack.slug)
  }
}

export const stackToolRepository = new StackToolRepository()

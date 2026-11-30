import type { ID, PostStatus, ProjectStatus } from '~~/shared/types/console'

/** Query params accepted by the paginated admin list endpoints. */
export interface ListParams {
  search?: string
  page?: number
  pageSize?: number
  sort?: string
  direction?: 'asc' | 'desc'
}

export type ProjectListParams = ListParams & {
  status?: ProjectStatus | 'all'
  featured?: boolean
  typeId?: ID
  technologyId?: ID
}

export type PostListParams = ListParams & {
  status?: PostStatus | 'all'
  tag?: string
}

export type MediaListParams = ListParams & {
  type?: 'image' | 'document' | 'all'
}

export interface ActivityParams {
  limit?: number
  since?: string
  until?: string
}

/** One validation problem returned by the API (HTTP 422). `path` uses dots: "links.0.url". */
export interface ApiIssue {
  path: string
  message: string
}

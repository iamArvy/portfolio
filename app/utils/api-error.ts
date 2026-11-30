import type { ApiIssue } from '~/types/api'

/** Shape of an ofetch error thrown for a failed API call (the H3 error body lives in `data`). */
interface ApiErrorLike {
  status?: number
  statusCode?: number
  message?: string
  data?: {
    message?: string
    data?: { issues?: ApiIssue[] }
  }
}

export function apiErrorStatus(error: unknown): number | undefined {
  const e = error as ApiErrorLike | null
  return e?.statusCode ?? e?.status
}

export const isUnauthorizedError = (error: unknown) => apiErrorStatus(error) === 401

/** Best human-readable message for an API error. Does not log (unlike handleError). */
export function apiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  const e = error as ApiErrorLike | null
  return e?.data?.message || (error instanceof Error && error.message) || fallback
}

export function apiErrorIssues(error: unknown): ApiIssue[] {
  return (error as ApiErrorLike | null)?.data?.data?.issues ?? []
}

/** "links.0.url" -> "links[0].url" (vee-validate path syntax). */
export function toFormPath(path: string) {
  return path.replace(/\.(\d+)(?=\.|$)/g, '[$1]')
}

/**
 * Maps server validation issues onto form fields.
 * Returns true when at least one issue was applied; callers can then skip the generic toast.
 *
 *   const { setErrors } = useForm(...)
 *   catch (e) { if (!applyServerErrors(setErrors, e)) toast.error(apiErrorMessage(e)) }
 */
export function applyServerErrors(
  setErrors: (errors: Record<string, string>) => void,
  error: unknown
): boolean {
  const issues = apiErrorIssues(error)
  if (!issues.length) return false

  const errors: Record<string, string> = {}
  for (const issue of issues) {
    const path = toFormPath(issue.path)
    if (!(path in errors)) errors[path] = issue.message
  }

  setErrors(errors)
  return true
}

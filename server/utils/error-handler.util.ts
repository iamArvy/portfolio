import type { H3Event } from 'h3'
import { createError, isError } from 'h3'
import { ZodError } from 'zod'
import { HttpException, ValidationException } from '~~/server/utils/exceptions'

function zodIssues(error: ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message
  }))
}

export function handleApiError(error: unknown): never {
  // Already an H3 error (createError, readBody failures, requireUserSession...)
  if (isError(error)) {
    throw error
  }

  if (error instanceof ValidationException) {
    throw createError({
      statusCode: error.statusCode,
      statusMessage: error.error,
      message: error.message,
      data: { issues: error.issues }
    })
  }

  // Direct `schema.parse()` calls in handlers
  if (error instanceof ZodError) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Unprocessable Entity',
      message: 'Validation failed',
      data: { issues: zodIssues(error) }
    })
  }

  if (error instanceof HttpException) {
    throw createError({
      statusCode: error.statusCode,
      statusMessage: error.error,
      message: error.message
    })
  }

  console.error(error)

  throw createError({
    statusCode: 500,
    statusMessage: 'Internal Server Error',
    message: 'Something went wrong'
  })
}

export async function handleApiRequest<T>(
  handler: () => Promise<T>
): Promise<T> {
  try {
    return await handler()
  } catch (error) {
    return handleApiError(error)
  }
}

export async function handleAuthenticatedApiRequest<T>(
  event: H3Event,
  handler: () => Promise<T>
): Promise<T> {
  await requireAuth(event)
  return await handleApiRequest(handler)
}

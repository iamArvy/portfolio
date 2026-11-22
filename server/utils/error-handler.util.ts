import type { H3Event } from 'h3'
import { createError } from 'h3'
import { HttpException } from '~~/server/utils/exceptions'

export function handleApiError(error: unknown): never {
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
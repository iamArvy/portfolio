import type { H3Event } from 'h3'
import * as z from 'zod'
import { BadRequestException, ValidationException } from '~~/server/utils/exceptions'

/** Validate any value; throws a 422 ValidationException carrying per-field issues. */
export function parseValue<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value)

  if (!result.success) {
    throw new ValidationException(
      'Validation failed',
      result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message
      }))
    )
  }

  return result.data
}

export async function parseBody<T extends z.ZodType>(event: H3Event, schema: T): Promise<z.infer<T>> {
  const body = await readBody(event)
  return parseValue(schema, body ?? {})
}

export function parseQuery<T extends z.ZodType>(event: H3Event, schema: T): z.infer<T> {
  return parseValue(schema, getQuery(event))
}

export function requireParam(event: H3Event, name: string): string {
  const value = getRouterParam(event, name)

  if (!value) {
    throw new BadRequestException(`${name} is required`)
  }

  return value
}

export function parseParam<T extends z.ZodType>(event: H3Event, name: string, schema: T): z.infer<T> {
  return parseValue(schema, requireParam(event, name))
}

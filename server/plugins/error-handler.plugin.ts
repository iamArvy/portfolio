
import { HttpException } from '~~/server/utils/exceptions'

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('error', (error, { event }) => {
    if (!event) return

    if (error instanceof HttpException) {
      event.context.httpException = {
        statusCode: error.statusCode,
        error: error.error,
        message: error.message
      }
    }
  })
})

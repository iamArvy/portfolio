import { mediaService } from '~~/server/domains/media'
import { mediaUploadFieldsSchema } from '~~/shared/schemas'
import { BadRequestException } from '~~/server/utils/exceptions'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const parts = await readMultipartFormData(event)
    const file = parts?.find((part) => part.name === 'file' && part.filename)

    if (!parts || !file) throw new BadRequestException('A file is required (multipart field "file")')

    const fields = parseValue(
      mediaUploadFieldsSchema,
      Object.fromEntries(
        parts.filter((part) => part.name && !part.filename).map((part) => [part.name, part.data.toString('utf8')])
      )
    )

    const asset = await mediaService.upload({
      filename: file.filename!,
      type: file.type ?? '',
      data: file.data,
      ...fields
    })

    setResponseStatus(event, 201)
    return asset
  })
)

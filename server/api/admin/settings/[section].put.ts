import { settingsService } from '~~/server/domains/settings'
import { settingsSectionParamSchema, settingsSectionSchemas } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const section = parseParam(event, 'section', settingsSectionParamSchema)
    const value = await parseBody(event, settingsSectionSchemas[section])
    return await settingsService.update(section, value as never)
  })
)

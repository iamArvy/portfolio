import type { H3Event } from 'h3'
import type { LoginInput } from './auth.schema'

class AuthService {
  async login(event: H3Event, data: LoginInput) {
    const { password } = data

    const config = useRuntimeConfig(event)
    const adminPassword = config.adminPassword

    if (!adminPassword) {
      throw new InternalServerErrorException(
        'Admin password is not configured'
      )
    }

    if (password !== adminPassword) {
      throw new UnauthorizedException('Invalid Credentials')
    }

    await setUserSession(event, {
      user: {
        name: 'Superuser'
      }
    })

    return { message: 'Login Successful' }
  }
}

export const authService = new AuthService()

import { HttpException } from './base.exception'

export class BadRequestException extends HttpException {
  constructor(message = 'Bad Request') {
    super(message, 400, 'Bad Request')
  }
}

export class UnauthorizedException extends HttpException {
  constructor(message = 'Unauthorized') {
    super(message, 401, 'Unauthorized')
  }
}

export class ForbiddenException extends HttpException {
  constructor(message = 'Forbidden') {
    super(message, 403, 'Forbidden')
  }
}

export class NotFoundException extends HttpException {
  constructor(message = 'Not Found') {
    super(message, 404, 'Not Found')
  }
}

export class ConflictException extends HttpException {
  constructor(message = 'Conflict') {
    super(message, 409, 'Conflict')
  }
}

export class UnprocessableEntityException extends HttpException {
  constructor(message = 'Unprocessable Entity') {
    super(message, 422, 'Unprocessable Entity')
  }
}

/** 422 carrying per-field issues so forms can map them onto inputs. */
export class ValidationException extends UnprocessableEntityException {
  constructor(
    message = 'Validation failed',
    public readonly issues: { path: string; message: string }[] = []
  ) {
    super(message)
  }
}

export class TooManyRequestsException extends HttpException {
  constructor(message = 'Too Many Requests') {
    super(message, 429, 'Too Many Requests')
  }
}

export class InternalServerErrorException extends HttpException {
  constructor(message = 'Internal Server Error') {
    super(message, 500, 'Internal Server Error')
  }
}

export class ServiceUnavailableException extends HttpException {
  constructor(message = 'Service Unavailable') {
    super(message, 503, 'Service Unavailable')
  }
}

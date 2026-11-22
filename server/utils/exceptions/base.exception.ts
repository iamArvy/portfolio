
export class HttpException extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    public readonly error: string = 'Internal Server Error'
  ) {
    super(message)

    this.name = this.constructor.name

    Object.setPrototypeOf(this, new.target.prototype)
  }
}

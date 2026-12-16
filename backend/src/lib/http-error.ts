import type { ContentfulStatusCode } from 'hono/utils/http-status'

export class HttpError extends Error {
  readonly status: ContentfulStatusCode
  readonly fields: Record<string, string> | undefined

  constructor(status: ContentfulStatusCode, message: string, fields?: Record<string, string>) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.fields = fields
  }
}

export const badRequest = (message: string, fields?: Record<string, string>) =>
  new HttpError(400, message, fields)
export const unauthorized = (message = 'Zaloguj się, aby kontynuować') =>
  new HttpError(401, message)
export const forbidden = (message = 'Brak uprawnień') => new HttpError(403, message)
export const notFound = (message = 'Nie znaleziono') => new HttpError(404, message)
export const conflict = (message: string, fields?: Record<string, string>) =>
  new HttpError(409, message, fields)

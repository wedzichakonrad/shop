import { contactMessageSchema } from '@lumora/shared'
import { Hono } from 'hono'

import type { AppEnv } from '../../app.ts'
import { validate } from '../../lib/validate.ts'
import type { ContactRepository } from './contact.repository.ts'

export function contactRoutes(messages: ContactRepository) {
  return new Hono<AppEnv>().post('/', validate('json', contactMessageSchema), (c) => {
    messages.create(c.req.valid('json'))
    return c.json({ ok: true }, 201)
  })
}

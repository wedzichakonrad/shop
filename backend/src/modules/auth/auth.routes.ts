import { loginSchema, registerSchema } from '@lumora/shared'
import type { Context } from 'hono'
import { Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'

import type { AppEnv } from '../../app.ts'
import { conflict, HttpError } from '../../lib/http-error.ts'
import { hashPassword, verifyPassword } from '../../lib/password.ts'
import { validate } from '../../lib/validate.ts'
import { requireUser } from './middleware.ts'
import { SESSION_COOKIE, SESSION_TTL_SECONDS, type SessionStore } from './sessions.ts'
import { toPublicUser, type UsersRepository } from './users.repository.ts'

interface AuthDeps {
  users: UsersRepository
  sessions: SessionStore
  secureCookies: boolean
}

// Verified against when the e-mail is unknown, so response time does not reveal registered accounts.
const DUMMY_HASH = await hashPassword('timing-safe-dummy-password')

export function authRoutes({ users, sessions, secureCookies }: AuthDeps) {
  const startSession = (c: Context<AppEnv>, userId: number) => {
    setCookie(c, SESSION_COOKIE, sessions.create(userId), {
      httpOnly: true,
      secure: secureCookies,
      sameSite: 'Lax',
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    })
  }

  return new Hono<AppEnv>()
    .post('/register', validate('json', registerSchema), async (c) => {
      const input = c.req.valid('json')
      if (users.findByEmail(input.email)) {
        throw conflict('Konto z tym adresem już istnieje', {
          email: 'Ten adres e-mail jest już zajęty',
        })
      }
      const user = users.create({
        email: input.email,
        name: input.name,
        passwordHash: await hashPassword(input.password),
      })
      startSession(c, user.id)
      return c.json({ user: toPublicUser(user) }, 201)
    })
    .post('/login', validate('json', loginSchema), async (c) => {
      const { email, password } = c.req.valid('json')
      const user = users.findByEmail(email)
      const isValid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH)
      if (!user || !isValid) throw new HttpError(401, 'Nieprawidłowy e-mail lub hasło')
      startSession(c, user.id)
      return c.json({ user: toPublicUser(user) })
    })
    .post('/logout', (c) => {
      const token = getCookie(c, SESSION_COOKIE)
      if (token) sessions.destroy(token)
      deleteCookie(c, SESSION_COOKIE, { path: '/' })
      return c.body(null, 204)
    })
    .get('/me', (c) => c.json({ user: requireUser(c) }))
}

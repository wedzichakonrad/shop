import type { PublicUser } from '@lumora/shared'
import type { Context } from 'hono'
import { getCookie } from 'hono/cookie'
import { defineMiddleware } from 'hono/handler'

import type { AppEnv } from '../../app.ts'
import { forbidden, unauthorized } from '../../lib/http-error.ts'
import { SESSION_COOKIE, type SessionStore } from './sessions.ts'
import { toPublicUser, type UsersRepository } from './users.repository.ts'

/** Resolves the session cookie (if any) into `c.var.user`. Never rejects the request. */
export function sessionMiddleware(sessions: SessionStore, users: UsersRepository) {
  return defineMiddleware<AppEnv>(async (c, next) => {
    const token = getCookie(c, SESSION_COOKIE)
    const userId = token ? sessions.resolve(token) : undefined
    const user = userId === undefined ? undefined : users.findById(userId)
    c.set('user', user ? toPublicUser(user) : null)
    await next()
  })
}

export function requireUser(c: Context<AppEnv>): PublicUser {
  const user = c.get('user')
  if (!user) throw unauthorized()
  return user
}

export function requireAdmin(c: Context<AppEnv>): PublicUser {
  const user = requireUser(c)
  if (user.role !== 'admin') throw forbidden()
  return user
}

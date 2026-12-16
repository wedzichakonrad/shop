import { createHash, randomBytes } from 'node:crypto'

import { type Database, now } from '../../db/database.ts'

export const SESSION_COOKIE = 'lumora_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30

/** Only a hash of the token is stored, so a leaked database cannot be used to hijack sessions. */
const hashToken = (token: string) => createHash('sha256').update(token).digest('base64url')

export function createSessionStore(db: Database) {
  const insert = db.prepare(
    'INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)',
  )
  const find = db.prepare('SELECT user_id, expires_at FROM sessions WHERE id = ?')
  const remove = db.prepare('DELETE FROM sessions WHERE id = ?')
  const removeExpired = db.prepare('DELETE FROM sessions WHERE expires_at < ?')

  return {
    create(userId: number): string {
      const token = randomBytes(32).toString('base64url')
      const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString()
      insert.run(hashToken(token), userId, expiresAt, now())
      return token
    },
    /** Returns the user id for a valid session token, removing it if it has expired. */
    resolve(token: string): number | undefined {
      const id = hashToken(token)
      const row = find.get(id) as { user_id: number; expires_at: string } | undefined
      if (!row) return undefined
      if (row.expires_at < now()) {
        remove.run(id)
        return undefined
      }
      return row.user_id
    },
    destroy(token: string) {
      remove.run(hashToken(token))
    },
    purgeExpired() {
      removeExpired.run(now())
    },
  }
}

export type SessionStore = ReturnType<typeof createSessionStore>

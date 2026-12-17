import type { PublicUser, UserRole } from '@lumora/shared'

import { type Database, now } from '../../db/database.ts'

interface UserRow {
  id: number
  email: string
  name: string
  password_hash: string
  role: UserRole
  created_at: string
}

export interface UserWithPassword extends PublicUser {
  passwordHash: string
}

const toUser = (row: UserRow): UserWithPassword => ({
  id: row.id,
  email: row.email,
  name: row.name,
  role: row.role,
  createdAt: row.created_at,
  passwordHash: row.password_hash,
})

export function toPublicUser({
  passwordHash: _passwordHash,
  ...user
}: UserWithPassword): PublicUser {
  return user
}

export function createUsersRepository(db: Database) {
  const byEmail = db.prepare('SELECT * FROM users WHERE email = ?')
  const byId = db.prepare('SELECT * FROM users WHERE id = ?')
  const insert = db.prepare(
    'INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)',
  )
  const countCustomers = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'")
  const updateProfile = db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?')
  const updatePassword = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?')

  return {
    findByEmail(email: string) {
      const row = byEmail.get(email) as UserRow | undefined
      return row && toUser(row)
    },
    findById(id: number) {
      const row = byId.get(id) as UserRow | undefined
      return row && toUser(row)
    },
    create(input: { email: string; name: string; passwordHash: string; role?: UserRole }) {
      const { lastInsertRowid } = insert.run(
        input.email,
        input.name,
        input.passwordHash,
        input.role ?? 'customer',
        now(),
      )
      const user = this.findById(Number(lastInsertRowid))
      if (!user) throw new Error('User was not created')
      return user
    },
    updateProfile(id: number, input: { name: string; email: string }) {
      updateProfile.run(input.name, input.email, id)
    },
    updatePassword(id: number, passwordHash: string) {
      updatePassword.run(passwordHash, id)
    },
    countCustomers() {
      return (countCustomers.get() as { count: number }).count
    },
  }
}

export type UsersRepository = ReturnType<typeof createUsersRepository>

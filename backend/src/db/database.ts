import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

import { MIGRATIONS } from './migrations.ts'

export type Database = DatabaseSync

export function openDatabase(path: string): Database {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })

  const db = new DatabaseSync(path)
  db.exec('PRAGMA foreign_keys = ON')
  if (path !== ':memory:') db.exec('PRAGMA journal_mode = WAL')
  migrate(db)
  return db
}

export function migrate(db: Database) {
  const row = db.prepare('PRAGMA user_version').get() as { user_version: number }
  if (row.user_version >= MIGRATIONS.length) return

  // Table rebuilds must not cascade deletes into child tables. This pragma is ignored inside a
  // transaction, so it is toggled around them, and integrity is checked before turning it back on.
  db.exec('PRAGMA foreign_keys = OFF')
  try {
    for (let version = row.user_version; version < MIGRATIONS.length; version++) {
      transaction(db, () => {
        db.exec(MIGRATIONS[version] ?? '')
        const violations = db.prepare('PRAGMA foreign_key_check').all()
        if (violations.length > 0) throw new Error(`Migration ${version + 1} broke foreign keys`)
        db.exec(`PRAGMA user_version = ${version + 1}`)
      })
    }
  } finally {
    db.exec('PRAGMA foreign_keys = ON')
  }
}

/** Runs `fn` inside a transaction, rolling back if it throws. */
export function transaction<T>(db: Database, fn: () => T): T {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export const now = () => new Date().toISOString()

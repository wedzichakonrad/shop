import type { ContactMessage, ContactMessageInput } from '@lumora/shared'

import { type Database, now } from '../../db/database.ts'

interface MessageRow extends ContactMessageInput {
  id: number
  created_at: string
}

export function createContactRepository(db: Database) {
  const insert = db.prepare(
    'INSERT INTO contact_messages (name, email, topic, message, created_at) VALUES (?, ?, ?, ?, ?)',
  )
  const all = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC')
  const count = db.prepare('SELECT COUNT(*) AS count FROM contact_messages')

  return {
    create(input: ContactMessageInput) {
      insert.run(input.name, input.email, input.topic, input.message, now())
    },
    list: (): ContactMessage[] =>
      (all.all() as unknown as MessageRow[]).map(({ created_at, ...row }) => ({
        ...row,
        createdAt: created_at,
      })),
    count: () => (count.get() as { count: number }).count,
  }
}

export type ContactRepository = ReturnType<typeof createContactRepository>

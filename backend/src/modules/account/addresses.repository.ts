import type { SavedAddress, ShippingAddress } from '@lumora/shared'

import { type Database, now, transaction } from '../../db/database.ts'

interface AddressRow {
  id: number
  label: string
  address: string
  is_default: number
}

const toAddress = (row: AddressRow): SavedAddress => ({
  id: row.id,
  label: row.label,
  address: JSON.parse(row.address) as ShippingAddress,
  isDefault: row.is_default === 1,
})

interface AddressInput {
  label: string
  address: ShippingAddress
  isDefault: boolean
}

export function createAddressesRepository(db: Database) {
  const list = db.prepare(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id ASC',
  )
  const find = db.prepare('SELECT * FROM addresses WHERE id = ? AND user_id = ?')
  const count = db.prepare('SELECT COUNT(*) AS count FROM addresses WHERE user_id = ?')
  const insert = db.prepare(
    'INSERT INTO addresses (user_id, label, address, is_default, created_at) VALUES (?, ?, ?, ?, ?)',
  )
  const update = db.prepare(
    'UPDATE addresses SET label = ?, address = ?, is_default = ? WHERE id = ? AND user_id = ?',
  )
  const remove = db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?')
  const clearDefault = db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?')
  const promoteOldest = db.prepare(`
    UPDATE addresses SET is_default = 1
    WHERE id = (SELECT id FROM addresses WHERE user_id = ? ORDER BY id LIMIT 1)
      AND NOT EXISTS (SELECT 1 FROM addresses WHERE user_id = ? AND is_default = 1)`)

  const findOne = (userId: number, id: number) => {
    const row = find.get(id, userId) as AddressRow | undefined
    return row && toAddress(row)
  }

  /** Exactly one address is the default whenever the user has any. */
  const ensureDefault = (userId: number) => promoteOldest.run(userId, userId)

  return {
    list: (userId: number) => (list.all(userId) as unknown as AddressRow[]).map(toAddress),
    find: findOne,
    create(userId: number, input: AddressInput): SavedAddress {
      return transaction(db, () => {
        const isFirst = (count.get(userId) as { count: number }).count === 0
        if (input.isDefault) clearDefault.run(userId)
        const { lastInsertRowid } = insert.run(
          userId,
          input.label,
          JSON.stringify(input.address),
          input.isDefault || isFirst ? 1 : 0,
          now(),
        )
        const address = findOne(userId, Number(lastInsertRowid))
        if (!address) throw new Error('Address was not created')
        return address
      })
    },
    update(userId: number, id: number, input: AddressInput): SavedAddress | undefined {
      return transaction(db, () => {
        if (!findOne(userId, id)) return undefined
        if (input.isDefault) clearDefault.run(userId)
        update.run(input.label, JSON.stringify(input.address), input.isDefault ? 1 : 0, id, userId)
        ensureDefault(userId)
        return findOne(userId, id)
      })
    },
    remove(userId: number, id: number): boolean {
      return transaction(db, () => {
        const { changes } = remove.run(id, userId)
        ensureDefault(userId)
        return Number(changes) > 0
      })
    },
  }
}

export type AddressesRepository = ReturnType<typeof createAddressesRepository>

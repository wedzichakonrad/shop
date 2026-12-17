import { type Database, now } from '../../db/database.ts'

export function createFavoritesRepository(db: Database) {
  const list = db.prepare(
    'SELECT product_id FROM favorites WHERE user_id = ? ORDER BY created_at DESC, rowid DESC',
  )
  const add = db.prepare(
    'INSERT OR IGNORE INTO favorites (user_id, product_id, created_at) VALUES (?, ?, ?)',
  )
  const remove = db.prepare('DELETE FROM favorites WHERE user_id = ? AND product_id = ?')

  return {
    list: (userId: number) =>
      (list.all(userId) as { product_id: string }[]).map((row) => row.product_id),
    add(userId: number, productId: string) {
      add.run(userId, productId, now())
    },
    remove(userId: number, productId: string) {
      remove.run(userId, productId)
    },
  }
}

export type FavoritesRepository = ReturnType<typeof createFavoritesRepository>

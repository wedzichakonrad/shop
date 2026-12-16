import { CATALOG } from '@lumora/shared'

import { hashPassword } from '../lib/password.ts'
import type { UsersRepository } from '../modules/auth/users.repository.ts'
import type { Database } from './database.ts'

/** Inserts the catalog on first run. Existing products (and their stock) are left untouched. */
export function seedCatalog(db: Database) {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO products
      (id, slug, name, tagline, description, category, price, rating, is_new, stock, palette, shape, details, position)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)

  CATALOG.forEach((product, position) => {
    insert.run(
      product.id,
      product.slug,
      product.name,
      product.tagline,
      product.description,
      product.category,
      product.price,
      product.rating,
      product.isNew ? 1 : 0,
      product.stock,
      JSON.stringify(product.palette),
      product.shape,
      JSON.stringify(product.details),
      position,
    )
  })
}

/** Creates the shop (admin) account if it does not exist yet. */
export async function seedAdmin(
  users: UsersRepository,
  admin: { email: string; name: string; password: string },
) {
  if (users.findByEmail(admin.email)) return false
  users.create({
    email: admin.email,
    name: admin.name,
    passwordHash: await hashPassword(admin.password),
    role: 'admin',
  })
  return true
}

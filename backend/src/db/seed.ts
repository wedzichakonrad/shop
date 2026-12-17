import { CATALOG, type Discount } from '@lumora/shared'

import { hashPassword } from '../lib/password.ts'
import type { UsersRepository } from '../modules/auth/users.repository.ts'
import type { Database } from './database.ts'

/**
 * Inserts the catalog, and refreshes descriptive fields (names, colors, specs) on later runs.
 * Stock is only set on insert, so reservations made by real orders are never overwritten.
 */
export function seedCatalog(db: Database) {
  const upsert = db.prepare(`
    INSERT INTO products
      (id, slug, name, tagline, description, category, price, rating, is_new, stock,
       palette, shape, details, position, colors, specs, care)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?, ?)
    ON CONFLICT (id) DO UPDATE SET
      slug = excluded.slug, name = excluded.name, tagline = excluded.tagline,
      description = excluded.description, category = excluded.category, price = excluded.price,
      rating = excluded.rating, is_new = excluded.is_new, palette = excluded.palette,
      shape = excluded.shape, position = excluded.position, colors = excluded.colors,
      specs = excluded.specs, care = excluded.care`)

  CATALOG.forEach((product, position) => {
    upsert.run(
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
      JSON.stringify(product.colors[0].palette),
      product.shape,
      position,
      JSON.stringify(product.colors),
      JSON.stringify(product.specs),
      product.care,
    )
  })
}

export const DEMO_DISCOUNTS: readonly Discount[] = [
  {
    code: 'ZIMA10',
    kind: 'percent',
    value: 10,
    minSubtotal: 0,
    description: 'Kolekcja Zima: −10% na całe zamówienie',
  },
  {
    code: 'WITAJ20',
    kind: 'amount',
    value: 2000,
    minSubtotal: 10000,
    description: '−20 zł na zakupy od 100 zł',
  },
]

export function seedDiscounts(db: Database) {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO discount_codes (code, kind, value, min_subtotal, description) VALUES (?, ?, ?, ?, ?)',
  )
  for (const discount of DEMO_DISCOUNTS) {
    insert.run(
      discount.code,
      discount.kind,
      discount.value,
      discount.minSubtotal,
      discount.description,
    )
  }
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

import { DatabaseSync } from 'node:sqlite'

import { describe, expect, it } from 'vitest'

import { migrate } from './database.ts'
import { MIGRATIONS } from './migrations.ts'

describe('migrations', () => {
  it('upgrades a v1 database without losing orders or their items', () => {
    const db = new DatabaseSync(':memory:')
    db.exec('PRAGMA foreign_keys = ON')
    db.exec(MIGRATIONS[0]!)
    db.exec('PRAGMA user_version = 1')
    db.exec(`
      INSERT INTO users (id, email, name, password_hash, created_at)
        VALUES (1, 'ola@example.com', 'Ola', 'x', '2026-01-01');
      INSERT INTO products (id, slug, name, tagline, description, category, price, rating, stock,
        palette, shape, details, position)
        VALUES ('p-01', 'wazon', 'Wazon', '', '', 'ceramika', 100, 5, 1, '[]', 'arch', '[]', 0);
      INSERT INTO orders (id, number, user_id, status, subtotal, shipping_cost, total,
        payment_method, shipping, created_at, updated_at)
        VALUES (1, 'LUM-2026-00001', 1, 'pending', 100, 0, 100, 'blik', '{}', '2026-01-01', '2026-01-01');
      INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
        VALUES (1, 'p-01', 'Wazon', 100, 1);
    `)

    migrate(db)

    expect(db.prepare('PRAGMA user_version').get()).toEqual({ user_version: MIGRATIONS.length })
    expect(db.prepare('SELECT user_id, email, discount FROM orders').all()).toEqual([
      { user_id: 1, email: 'ola@example.com', discount: 0 },
    ])
    expect(db.prepare('SELECT COUNT(*) AS count FROM order_items').get()).toEqual({ count: 1 })
    expect(db.prepare('PRAGMA foreign_keys').get()).toEqual({ foreign_keys: 1 })
  })
})

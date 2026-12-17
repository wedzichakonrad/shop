import type { Category, Product, ProductShape } from '@lumora/shared'

import type { Database } from '../../db/database.ts'

interface ProductRow {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  category: Category
  price: number
  rating: number
  is_new: number
  stock: number
  shape: ProductShape
  position: number
  colors: string
  specs: string
  care: string
}

const toProduct = (row: ProductRow): Product => ({
  id: row.id,
  number: row.position + 1,
  slug: row.slug,
  name: row.name,
  tagline: row.tagline,
  description: row.description,
  category: row.category,
  price: row.price,
  rating: row.rating,
  isNew: row.is_new === 1,
  stock: row.stock,
  shape: row.shape,
  colors: JSON.parse(row.colors) as Product['colors'],
  specs: JSON.parse(row.specs) as Product['specs'],
  care: row.care,
})

export function createProductsRepository(db: Database) {
  const all = db.prepare('SELECT * FROM products ORDER BY position')
  const bySlug = db.prepare('SELECT * FROM products WHERE slug = ?')
  const byId = db.prepare('SELECT * FROM products WHERE id = ?')
  const adjustStock = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?')

  return {
    list: () => (all.all() as unknown as ProductRow[]).map(toProduct),
    findBySlug(slug: string) {
      const row = bySlug.get(slug) as ProductRow | undefined
      return row && toProduct(row)
    },
    findById(id: string) {
      const row = byId.get(id) as ProductRow | undefined
      return row && toProduct(row)
    },
    /** Positive delta restocks, negative reserves. The CHECK constraint guards against overselling. */
    adjustStock(id: string, delta: number) {
      adjustStock.run(delta, id)
    },
  }
}

export type ProductsRepository = ReturnType<typeof createProductsRepository>

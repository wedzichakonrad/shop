import { Hono } from 'hono'

import type { AppEnv } from '../../app.ts'
import { notFound } from '../../lib/http-error.ts'
import type { ProductsRepository } from './products.repository.ts'

export function productRoutes(products: ProductsRepository) {
  return new Hono<AppEnv>()
    .get('/', (c) => c.json({ products: products.list() }))
    .get('/:slug', (c) => {
      const product = products.findBySlug(c.req.param('slug'))
      if (!product) throw notFound('Nie ma takiego produktu')
      return c.json({ product })
    })
}

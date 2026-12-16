import { CATALOG as PRODUCTS } from '@lumora/shared'
import { describe, expect, it } from 'vitest'

import { queryProducts } from './utils'

describe('queryProducts', () => {
  it('returns every product for the default query', () => {
    const result = queryProducts(PRODUCTS, { category: 'all', search: '', sort: 'featured' })
    expect(result).toHaveLength(PRODUCTS.length)
  })

  it('filters by category', () => {
    const result = queryProducts(PRODUCTS, { category: 'ceramika', search: '', sort: 'featured' })
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((product) => product.category === 'ceramika')).toBe(true)
  })

  it('searches ignoring case and Polish diacritics', () => {
    const result = queryProducts(PRODUCTS, { category: 'all', search: 'SWIECA', sort: 'featured' })
    expect(result.map((product) => product.slug)).toEqual(['swieca-ember'])
  })

  it('sorts by price ascending without mutating the input', () => {
    const snapshot = [...PRODUCTS]
    const result = queryProducts(PRODUCTS, { category: 'all', search: '', sort: 'price-asc' })
    const prices = result.map((product) => product.price)
    expect(prices).toEqual(prices.toSorted((a, b) => a - b))
    expect(PRODUCTS).toEqual(snapshot)
  })

  it('sorts by rating descending', () => {
    const result = queryProducts(PRODUCTS, { category: 'all', search: '', sort: 'rating' })
    expect(result[0]?.rating).toBe(Math.max(...PRODUCTS.map((product) => product.rating)))
  })
})

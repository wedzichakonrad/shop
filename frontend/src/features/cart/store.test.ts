import {
  CATALOG,
  FREE_SHIPPING_THRESHOLD,
  MAX_QUANTITY,
  type Product,
  SHIPPING_COST,
} from '@lumora/shared'
import { describe, expect, it } from 'vitest'

import { summarizeCart, useCartStore } from './store'

const [first, second] = CATALOG as [Product, Product]
const cart = () => useCartStore.getState()

describe('cart store', () => {
  it('adds a new product and merges repeated adds', () => {
    cart().addItem(first.id)
    cart().addItem(first.id, 2)
    expect(cart().lines).toEqual([{ productId: first.id, quantity: 3 }])
  })

  it('caps quantity at the maximum', () => {
    cart().addItem(first.id, MAX_QUANTITY + 5)
    expect(cart().lines[0]?.quantity).toBe(MAX_QUANTITY)
  })

  it('removes a line when quantity drops to zero', () => {
    cart().addItem(first.id)
    cart().setQuantity(first.id, 0)
    expect(cart().lines).toEqual([])
  })

  it('removes and clears items', () => {
    cart().addItem(first.id)
    cart().addItem(second.id)
    cart().removeItem(first.id)
    expect(cart().lines.map((line) => line.productId)).toEqual([second.id])
    cart().clear()
    expect(cart().lines).toEqual([])
  })

  it('persists lines but not UI state', () => {
    cart().addItem(first.id)
    cart().openCart()
    const stored = JSON.parse(localStorage.getItem('lumora-cart') ?? '{}') as {
      state: Record<string, unknown>
    }
    expect(stored.state).toEqual({ lines: [{ productId: first.id, quantity: 1 }] })
  })
})

describe('summarizeCart', () => {
  it('returns an empty summary with no shipping cost', () => {
    expect(summarizeCart([], CATALOG)).toMatchObject({
      count: 0,
      subtotal: 0,
      shipping: 0,
      total: 0,
    })
  })

  it('charges shipping below the threshold', () => {
    const cheapest = CATALOG.toSorted((a, b) => a.price - b.price)[0]!
    const summary = summarizeCart([{ productId: cheapest.id, quantity: 1 }], CATALOG)
    expect(summary.shipping).toBe(SHIPPING_COST)
    expect(summary.total).toBe(cheapest.price + SHIPPING_COST)
    expect(summary.remainingForFreeShipping).toBe(FREE_SHIPPING_THRESHOLD - cheapest.price)
  })

  it('ships for free above the threshold', () => {
    const summary = summarizeCart([{ productId: first.id, quantity: 2 }], CATALOG)
    expect(summary.subtotal).toBe(first.price * 2)
    expect(summary.shipping).toBe(0)
  })

  it('ignores products missing from the catalog', () => {
    expect(summarizeCart([{ productId: 'nope', quantity: 3 }], CATALOG).items).toEqual([])
  })
})

describe('cross-tab sync', () => {
  it('picks up cart changes written by another tab', async () => {
    const otherTabState = { state: { lines: [{ productId: first.id, quantity: 4 }] }, version: 0 }
    localStorage.setItem('lumora-cart', JSON.stringify(otherTabState))
    window.dispatchEvent(new StorageEvent('storage', { key: 'lumora-cart' }))

    await expect.poll(() => cart().lines).toEqual([{ productId: first.id, quantity: 4 }])
  })
})

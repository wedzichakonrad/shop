import {
  CATALOG,
  type Discount,
  FREE_SHIPPING_THRESHOLD,
  MAX_QUANTITY,
  type Product,
  SHIPPING_COST,
} from '@lumora/shared'
import { describe, expect, it } from 'vitest'

import { summarizeCart, useCartStore } from './store'

const [first, second] = CATALOG as [Product, Product]
const firstKey = { productId: first.id, colorId: first.colors[0].id }
const secondColor = first.colors[1]!
const cart = () => useCartStore.getState()

const percent: Discount = {
  code: 'ZIMA10',
  kind: 'percent',
  value: 10,
  minSubtotal: 0,
  description: '',
}

describe('cart store', () => {
  it('adds a new product and merges repeated adds of the same color', () => {
    cart().addItem(firstKey)
    cart().addItem(firstKey, 2)
    expect(cart().lines).toEqual([{ ...firstKey, quantity: 3 }])
  })

  it('keeps colors of the same product on separate lines', () => {
    cart().addItem(firstKey)
    cart().addItem({ productId: first.id, colorId: secondColor.id })
    expect(cart().lines.map((line) => line.colorId)).toEqual([firstKey.colorId, secondColor.id])

    cart().removeItem(firstKey)
    expect(cart().lines.map((line) => line.colorId)).toEqual([secondColor.id])
  })

  it('caps quantity at the maximum', () => {
    cart().addItem(firstKey, MAX_QUANTITY + 5)
    expect(cart().lines[0]?.quantity).toBe(MAX_QUANTITY)
  })

  it('removes a line when quantity drops to zero', () => {
    cart().addItem(firstKey)
    cart().setQuantity(firstKey, 0)
    expect(cart().lines).toEqual([])
  })

  it('clears items together with the discount', () => {
    cart().addItem(firstKey)
    cart().setDiscount(percent)
    cart().clear()
    expect(cart()).toMatchObject({ lines: [], discount: null })
  })

  it('persists lines and the discount but not UI state', () => {
    cart().addItem(firstKey)
    cart().openCart()
    const stored = JSON.parse(localStorage.getItem('lumora-cart') ?? '{}') as {
      state: Record<string, unknown>
    }
    expect(stored.state).toEqual({ lines: [{ ...firstKey, quantity: 1 }], discount: null })
  })

  it('upgrades carts saved before colors existed', async () => {
    localStorage.setItem(
      'lumora-cart',
      JSON.stringify({ state: { lines: [{ productId: first.id, quantity: 2 }] }, version: 0 }),
    )
    await useCartStore.persist.rehydrate()
    const summary = summarizeCart(cart().lines, CATALOG)
    expect(summary.items[0]).toMatchObject({ colorId: first.colors[0].id, quantity: 2 })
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
    const summary = summarizeCart(
      [{ productId: cheapest.id, colorId: cheapest.colors[0].id, quantity: 1 }],
      CATALOG,
    )
    expect(summary.shipping).toBe(SHIPPING_COST)
    expect(summary.total).toBe(cheapest.price + SHIPPING_COST)
    expect(summary.remainingForFreeShipping).toBe(FREE_SHIPPING_THRESHOLD - cheapest.price)
  })

  it('ships for free above the threshold', () => {
    const summary = summarizeCart([{ ...firstKey, quantity: 2 }], CATALOG)
    expect(summary.subtotal).toBe(first.price * 2)
    expect(summary.shipping).toBe(0)
  })

  it('applies a discount to the preview total', () => {
    const summary = summarizeCart([{ ...firstKey, quantity: 2 }], CATALOG, percent)
    expect(summary.discount).toBe(Math.round(first.price * 2 * 0.1))
    expect(summary.total).toBe(summary.subtotal - summary.discount + summary.shipping)
  })

  it('falls back to the default color and ignores unknown products', () => {
    const summary = summarizeCart(
      [
        { productId: second.id, colorId: 'nie-ma', quantity: 1 },
        { productId: 'nope', colorId: '', quantity: 3 },
      ],
      CATALOG,
    )
    expect(summary.items.map((item) => [item.productId, item.color.id])).toEqual([
      [second.id, second.colors[0].id],
    ])
  })
})

describe('cross-tab sync', () => {
  it('picks up cart changes written by another tab', async () => {
    const otherTabState = {
      state: { lines: [{ ...firstKey, quantity: 4 }], discount: null },
      version: 1,
    }
    localStorage.setItem('lumora-cart', JSON.stringify(otherTabState))
    window.dispatchEvent(new StorageEvent('storage', { key: 'lumora-cart' }))

    await expect.poll(() => cart().lines).toEqual([{ ...firstKey, quantity: 4 }])
  })
})

import { describe, expect, it } from 'vitest'

import {
  calculateDiscount,
  type Discount,
  discountLabel,
  FREE_SHIPPING_THRESHOLD,
  priceOrder,
  SHIPPING_COST,
} from './pricing.ts'

const percent: Discount = {
  code: 'ZIMA10',
  kind: 'percent',
  value: 10,
  minSubtotal: 0,
  description: '',
}
const amount: Discount = {
  code: 'WITAJ20',
  kind: 'amount',
  value: 2000,
  minSubtotal: 10000,
  description: '',
}

describe('pricing', () => {
  it('rounds percent discounts to whole grosze', () => {
    expect(calculateDiscount(percent, 12345)).toBe(1235)
  })

  it('ignores amount discounts below their minimum and never goes negative', () => {
    expect(calculateDiscount(amount, 9999)).toBe(0)
    expect(calculateDiscount({ ...amount, minSubtotal: 0 }, 1500)).toBe(1500)
  })

  it('bases free shipping on the discounted products total', () => {
    const subtotal = FREE_SHIPPING_THRESHOLD + 1000
    expect(priceOrder(subtotal)).toEqual({ subtotal, discount: 0, shipping: 0, total: subtotal })

    const discounted = priceOrder(subtotal, percent)
    expect(discounted.shipping).toBe(SHIPPING_COST)
    expect(discounted.total).toBe(subtotal - discounted.discount + SHIPPING_COST)
  })

  it('labels discounts for the UI', () => {
    expect(discountLabel(percent)).toBe('−10%')
    expect(discountLabel(amount)).toBe('−20 zł')
  })
})

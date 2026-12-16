import { describe, expect, it } from 'vitest'

import { formatPrice, pluralize } from './format'

describe('formatPrice', () => {
  it('formats grosze as PLN', () => {
    expect(formatPrice(24900).replace(/\s/g, ' ')).toBe('249,00 zł')
  })

  it('handles zero', () => {
    expect(formatPrice(0).replace(/\s/g, ' ')).toBe('0,00 zł')
  })
})

describe('pluralize', () => {
  const forms = ['produkt', 'produkty', 'produktów'] as const

  it.each([
    [0, 'produktów'],
    [1, 'produkt'],
    [2, 'produkty'],
    [4, 'produkty'],
    [5, 'produktów'],
    [12, 'produktów'],
    [14, 'produktów'],
    [22, 'produkty'],
    [25, 'produktów'],
  ])('%i → %s', (count, expected) => {
    expect(pluralize(count, forms)).toBe(expected)
  })
})

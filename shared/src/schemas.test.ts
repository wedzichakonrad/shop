import { describe, expect, it } from 'vitest'

import { createOrderSchema, registerSchema } from './schemas.ts'

const shipping = {
  fullName: 'Jan Kowalski',
  street: 'Spokojna 7/3',
  postalCode: '00-001',
  city: 'Warszawa',
  phone: '+48 600 100 200',
}

describe('registerSchema', () => {
  it('normalizes the e-mail address', () => {
    const result = registerSchema.parse({
      name: 'Ola',
      email: ' OLA@Example.com ',
      password: 'x'.repeat(8),
    })
    expect(result.email).toBe('ola@example.com')
  })

  it('rejects short passwords with a Polish message', () => {
    const result = registerSchema.safeParse({
      name: 'Ola',
      email: 'ola@example.com',
      password: 'short',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toMatch(/8 znaków/)
  })
})

describe('createOrderSchema', () => {
  it('accepts a valid order', () => {
    const result = createOrderSchema.safeParse({
      items: [{ productId: 'p-01', colorId: 'glina', quantity: 2 }],
      shipping,
      paymentMethod: 'blik',
    })
    expect(result.success).toBe(true)
  })

  it('normalizes postal codes typed without a dash', () => {
    const result = createOrderSchema.parse({
      items: [{ productId: 'p-01', colorId: 'glina', quantity: 1 }],
      shipping: { ...shipping, postalCode: '00001' },
      paymentMethod: 'blik',
    })
    expect(result.shipping.postalCode).toBe('00-001')
  })

  it('rejects duplicate products and bad postal codes', () => {
    const result = createOrderSchema.safeParse({
      items: [
        { productId: 'p-01', colorId: 'glina', quantity: 1 },
        { productId: 'p-01', colorId: 'glina', quantity: 1 },
      ],
      shipping: { ...shipping, postalCode: '0001' },
      paymentMethod: 'blik',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual(
      expect.arrayContaining(['items', 'shipping.postalCode']),
    )
  })
})

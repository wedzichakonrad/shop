import { describe, expect, it } from 'vitest'

import { hashPassword, verifyPassword } from './password.ts'

describe('password hashing', () => {
  it('verifies the right password only', async () => {
    const hash = await hashPassword('correct horse battery staple')
    expect(hash).toMatch(/^scrypt\$/)
    expect(await verifyPassword('correct horse battery staple', hash)).toBe(true)
    expect(await verifyPassword('wrong', hash)).toBe(false)
  })

  it('salts every hash', async () => {
    expect(await hashPassword('same')).not.toBe(await hashPassword('same'))
  })

  it('rejects malformed hashes', async () => {
    expect(await verifyPassword('x', 'plain-text')).toBe(false)
  })
})

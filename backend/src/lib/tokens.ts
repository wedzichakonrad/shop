import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'

export const createToken = () => randomBytes(32).toString('base64url')

/** Tokens are stored only as hashes, so a leaked database cannot be used to open anything. */
export const hashToken = (token: string) => createHash('sha256').update(token).digest('base64url')

export function tokenMatches(token: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashToken(token))
  const expected = Buffer.from(expectedHash)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

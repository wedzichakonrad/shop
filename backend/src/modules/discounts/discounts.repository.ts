import type { Discount, DiscountKind } from '@lumora/shared'

import type { Database } from '../../db/database.ts'

interface DiscountRow {
  code: string
  kind: DiscountKind
  value: number
  min_subtotal: number
  description: string
}

export function createDiscountsRepository(db: Database) {
  const byCode = db.prepare('SELECT * FROM discount_codes WHERE code = ? AND active = 1')

  return {
    /** Codes are stored upper-case; callers pass input normalized by `discountCodeSchema`. */
    findActive(code: string): Discount | undefined {
      const row = byCode.get(code) as DiscountRow | undefined
      return (
        row && {
          code: row.code,
          kind: row.kind,
          value: row.value,
          minSubtotal: row.min_subtotal,
          description: row.description,
        }
      )
    },
  }
}

export type DiscountsRepository = ReturnType<typeof createDiscountsRepository>

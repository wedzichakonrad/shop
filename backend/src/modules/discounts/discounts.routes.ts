import { discountCodeSchema } from '@lumora/shared'
import { Hono } from 'hono'
import { z } from 'zod'

import type { AppEnv } from '../../app.ts'
import { notFound } from '../../lib/http-error.ts'
import { validate } from '../../lib/validate.ts'
import type { DiscountsRepository } from './discounts.repository.ts'

export const UNKNOWN_CODE = 'Nie znamy takiego kodu'

/** Lets the cart preview a code. The order endpoint validates it again on its own. */
export function discountRoutes(discounts: DiscountsRepository) {
  return new Hono<AppEnv>().get(
    '/:code',
    validate('param', z.object({ code: discountCodeSchema })),
    (c) => {
      const discount = discounts.findActive(c.req.valid('param').code)
      if (!discount) throw notFound(UNKNOWN_CODE)
      return c.json({ discount })
    },
  )
}

export const MAX_QUANTITY = 10
export const FREE_SHIPPING_THRESHOLD = 30000
export const SHIPPING_COST = 1990

/** Free shipping is based on what the customer pays for products, i.e. after the discount. */
export function calculateShipping(productsTotal: number): number {
  return productsTotal === 0 || productsTotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST
}

export type DiscountKind = 'percent' | 'amount'

export interface Discount {
  code: string
  kind: DiscountKind
  /** Percent (1–100) for `percent`, grosze for `amount`. */
  value: number
  /** Minimum products subtotal in grosze for the code to apply. */
  minSubtotal: number
  description: string
}

export function discountLabel(discount: Pick<Discount, 'kind' | 'value'>): string {
  return discount.kind === 'percent'
    ? `−${discount.value}%`
    : `−${(discount.value / 100).toLocaleString('pl-PL')} zł`
}

/** Returns why a code cannot be used for this subtotal, or null when it applies. */
export function discountProblem(discount: Discount, subtotal: number): string | null {
  if (subtotal < discount.minSubtotal) {
    return `Kod ${discount.code} działa od ${(discount.minSubtotal / 100).toLocaleString('pl-PL')} zł`
  }
  return null
}

export function calculateDiscount(discount: Discount | null | undefined, subtotal: number): number {
  if (!discount || discountProblem(discount, subtotal)) return 0
  const amount =
    discount.kind === 'percent' ? Math.round((subtotal * discount.value) / 100) : discount.value
  return Math.min(amount, subtotal)
}

export interface PriceBreakdown {
  subtotal: number
  discount: number
  shipping: number
  total: number
}

/** The single source of truth for order totals, shared by the cart preview and the API. */
export function priceOrder(subtotal: number, discount?: Discount | null): PriceBreakdown {
  const discountAmount = calculateDiscount(discount, subtotal)
  const shipping = calculateShipping(subtotal - discountAmount)
  return {
    subtotal,
    discount: discountAmount,
    shipping,
    total: subtotal - discountAmount + shipping,
  }
}

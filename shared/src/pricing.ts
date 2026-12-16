export const MAX_QUANTITY = 10
export const FREE_SHIPPING_THRESHOLD = 30000
export const SHIPPING_COST = 1990

export function calculateShipping(subtotal: number): number {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST
}

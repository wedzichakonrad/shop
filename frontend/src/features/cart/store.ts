import {
  type Discount,
  findColor,
  FREE_SHIPPING_THRESHOLD,
  MAX_QUANTITY,
  priceOrder,
  type Product,
  type ProductColor,
} from '@lumora/shared'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface CartLine {
  productId: string
  colorId: string
  quantity: number
}

type LineKey = Pick<CartLine, 'productId' | 'colorId'>

interface CartState {
  lines: CartLine[]
  /** Code typed in the cart; the API is the one that decides whether it applies. */
  discount: Discount | null
  isOpen: boolean
  addItem: (line: LineKey, quantity?: number) => void
  setQuantity: (line: LineKey, quantity: number) => void
  removeItem: (line: LineKey) => void
  setDiscount: (discount: Discount | null) => void
  clear: () => void
  openCart: () => void
  closeCart: () => void
}

const CART_STORAGE_KEY = 'lumora-cart'

const clampQuantity = (quantity: number) => Math.max(0, Math.min(MAX_QUANTITY, quantity))
const sameLine = (a: LineKey, b: LineKey) => a.productId === b.productId && a.colorId === b.colorId

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      discount: null,
      isOpen: false,
      addItem: (key, quantity = 1) => {
        set((state) => {
          const existing = state.lines.find((line) => sameLine(line, key))
          if (!existing) {
            return { lines: [...state.lines, { ...key, quantity: clampQuantity(quantity) }] }
          }
          return {
            lines: state.lines.map((line) =>
              sameLine(line, key)
                ? { ...line, quantity: clampQuantity(line.quantity + quantity) }
                : line,
            ),
          }
        })
      },
      setQuantity: (key, quantity) => {
        set((state) => ({
          lines: state.lines
            .map((line) =>
              sameLine(line, key) ? { ...line, quantity: clampQuantity(quantity) } : line,
            )
            .filter((line) => line.quantity > 0),
        }))
      },
      removeItem: (key) => {
        set((state) => ({ lines: state.lines.filter((line) => !sameLine(line, key)) }))
      },
      setDiscount: (discount) => {
        set({ discount })
      },
      clear: () => {
        set({ lines: [], discount: null })
      },
      openCart: () => {
        set({ isOpen: true })
      },
      closeCart: () => {
        set({ isOpen: false })
      },
    }),
    {
      name: CART_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ lines: state.lines, discount: state.discount }),
      // v0 carts had no colors: an empty id resolves to the product's default color.
      migrate: (persisted, version) => {
        const state = persisted as { lines?: Partial<CartLine>[] }
        if (version === 0) {
          return {
            discount: null,
            lines: (state.lines ?? []).map((line) => ({ colorId: '', ...line })),
          }
        }
        return persisted as Pick<CartState, 'lines' | 'discount'>
      },
    },
  ),
)

export interface CartItem extends CartLine {
  product: Product
  color: ProductColor
  lineTotal: number
}

export interface CartSummary {
  items: CartItem[]
  count: number
  subtotal: number
  discount: number
  shipping: number
  total: number
  remainingForFreeShipping: number
}

/** Joins cart lines with the current catalog. Prices shown here are a preview; the API recalculates them. */
export function summarizeCart(
  lines: readonly CartLine[],
  products: readonly Product[],
  discount: Discount | null = null,
): CartSummary {
  const productsById = new Map(products.map((product) => [product.id, product]))
  const items = lines.flatMap<CartItem>((line) => {
    const product = productsById.get(line.productId)
    if (!product) return []
    const color = findColor(product, line.colorId)
    return [
      { ...line, colorId: color.id, product, color, lineTotal: product.price * line.quantity },
    ]
  })
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const prices = priceOrder(
    items.reduce((sum, item) => sum + item.lineTotal, 0),
    discount,
  )

  return {
    items,
    count,
    ...prices,
    remainingForFreeShipping: Math.max(
      0,
      FREE_SHIPPING_THRESHOLD - (prices.subtotal - prices.discount),
    ),
  }
}

/** Keeps the cart in sync when it changes in another tab of the same browser. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === CART_STORAGE_KEY) void useCartStore.persist.rehydrate()
  })
}

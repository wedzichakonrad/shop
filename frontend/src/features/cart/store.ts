import {
  calculateShipping,
  FREE_SHIPPING_THRESHOLD,
  MAX_QUANTITY,
  type Product,
} from '@lumora/shared'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface CartLine {
  productId: string
  quantity: number
}

interface CartState {
  lines: CartLine[]
  isOpen: boolean
  addItem: (productId: string, quantity?: number) => void
  setQuantity: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clear: () => void
  openCart: () => void
  closeCart: () => void
}

const CART_STORAGE_KEY = 'lumora-cart'

const clampQuantity = (quantity: number) => Math.max(0, Math.min(MAX_QUANTITY, quantity))

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      addItem: (productId, quantity = 1) => {
        set((state) => {
          const existing = state.lines.find((line) => line.productId === productId)
          if (!existing) {
            return { lines: [...state.lines, { productId, quantity: clampQuantity(quantity) }] }
          }
          return {
            lines: state.lines.map((line) =>
              line.productId === productId
                ? { ...line, quantity: clampQuantity(line.quantity + quantity) }
                : line,
            ),
          }
        })
      },
      setQuantity: (productId, quantity) => {
        set((state) => ({
          lines: state.lines
            .map((line) =>
              line.productId === productId ? { ...line, quantity: clampQuantity(quantity) } : line,
            )
            .filter((line) => line.quantity > 0),
        }))
      },
      removeItem: (productId) => {
        set((state) => ({ lines: state.lines.filter((line) => line.productId !== productId) }))
      },
      clear: () => {
        set({ lines: [] })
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
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
)

export interface CartItem extends CartLine {
  product: Product
  lineTotal: number
}

export interface CartSummary {
  items: CartItem[]
  count: number
  subtotal: number
  shipping: number
  total: number
  remainingForFreeShipping: number
}

/** Joins cart lines with the current catalog. Prices shown here are a preview; the API recalculates them. */
export function summarizeCart(
  lines: readonly CartLine[],
  products: readonly Product[],
): CartSummary {
  const productsById = new Map(products.map((product) => [product.id, product]))
  const items = lines.flatMap<CartItem>((line) => {
    const product = productsById.get(line.productId)
    return product ? [{ ...line, product, lineTotal: product.price * line.quantity }] : []
  })
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const shipping = calculateShipping(subtotal)

  return {
    items,
    count,
    subtotal,
    shipping,
    total: subtotal + shipping,
    remainingForFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
  }
}

/** Keeps the cart in sync when it changes in another tab of the same browser. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === CART_STORAGE_KEY) void useCartStore.persist.rehydrate()
  })
}

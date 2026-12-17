import type { PaymentMethod, ShippingAddress } from '@lumora/shared'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface CheckoutDetails {
  /** Only collected from guests; logged-in customers use their account e-mail. */
  email: string
  shipping: ShippingAddress
  /** Save the address to the account after ordering (logged-in customers only). */
  saveAddress: boolean
}

interface CheckoutState {
  details: CheckoutDetails | null
  paymentMethod: PaymentMethod
  setDetails: (details: CheckoutDetails) => void
  setPaymentMethod: (method: PaymentMethod) => void
  reset: () => void
}

/** Survives a reload during checkout, but not the end of the browser session. */
export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      details: null,
      paymentMethod: 'blik',
      setDetails: (details) => {
        set({ details })
      },
      setPaymentMethod: (paymentMethod) => {
        set({ paymentMethod })
      },
      reset: () => {
        set({ details: null, paymentMethod: 'blik' })
      },
    }),
    { name: 'lumora-checkout', storage: createJSONStorage(() => sessionStorage) },
  ),
)

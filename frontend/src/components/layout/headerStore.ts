import { create } from 'zustand'

/** Lets sticky page elements follow the header as it hides on scroll. */
export const useHeaderStore = create<{ hidden: boolean; setHidden: (hidden: boolean) => void }>()(
  (set) => ({
    hidden: false,
    setHidden: (hidden) => {
      set({ hidden })
    },
  }),
)

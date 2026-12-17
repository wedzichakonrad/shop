import { useSyncExternalStore } from 'react'

/** Live result of a CSS media query; false where `matchMedia` is unavailable. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => {
        list.removeEventListener('change', onChange)
      }
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Phones get their own layouts for a few screens (below Tailwind's `sm`). */
export const useIsPhone = () => useMediaQuery('(max-width: 639.98px)')

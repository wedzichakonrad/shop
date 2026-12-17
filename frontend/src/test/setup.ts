import '@testing-library/jest-dom/vitest'

import { createClient, createTestServer } from '@lumora/backend/testing'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

import { useCartStore } from '@/features/cart/store'
import { useCheckoutStore } from '@/features/checkout/store'

class IntersectionObserverStub implements IntersectionObserver {
  readonly root = null
  readonly rootMargin = ''
  readonly scrollMargin = ''
  readonly thresholds = []
  disconnect = vi.fn()
  observe = vi.fn()
  takeRecords = vi.fn(() => [])
  unobserve = vi.fn()
}

vi.stubGlobal('IntersectionObserver', IntersectionObserverStub)
vi.stubGlobal('scrollTo', vi.fn())
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe = vi.fn()
    unobserve = vi.fn()
    disconnect = vi.fn()
  },
)

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
})

/**
 * Every test talks to the real API (in-memory SQLite), wired in place of `fetch`.
 * This keeps frontend tests honest about the backend contract without a running server.
 */
beforeEach(async () => {
  const { app } = await createTestServer()
  vi.stubGlobal('fetch', createClient(app).fetch)
  localStorage.clear()
  useCartStore.setState({ lines: [], discount: null, isOpen: false })
  sessionStorage.clear()
  useCheckoutStore.getState().reset()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.stubGlobal('IntersectionObserver', IntersectionObserverStub)
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn()
      unobserve = vi.fn()
      disconnect = vi.fn()
    },
  )
})

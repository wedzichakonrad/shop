import { CATALOG, formatProductNumber } from '@lumora/shared'
import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { useCartStore } from '@/features/cart/store'
import { api } from '@/lib/api'
import { renderApp, signUpCustomer } from '@/test/renderApp'

const product = CATALOG.find((item) => item.stock > 5 && item.colors.length > 1)!

/** Pretend to be a phone: every `max-width` query matches. */
function emulatePhone() {
  const original = Object.getOwnPropertyDescriptor(window, 'matchMedia')
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes('max-width'),
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }),
  })
  return () => {
    if (original) Object.defineProperty(window, 'matchMedia', original)
  }
}

describe('phone layout', () => {
  let restore: () => void
  beforeEach(() => {
    restore = emulatePhone()
  })
  afterEach(() => {
    restore()
    document.body.style.paddingBottom = ''
  })

  it('opens the full-screen menu and navigates from it', async () => {
    const { user, router } = renderApp('/')
    await user.click(screen.getByRole('button', { name: 'Otwórz menu' }))

    const menu = await screen.findByRole('dialog', { name: 'Menu' })
    expect(within(menu).getByRole('button', { name: 'Zamknij menu' })).toHaveFocus()
    await user.click(within(menu).getByRole('link', { name: /Sklep/ }))

    expect(router.state.location.pathname).toBe('/sklep')
    await expect.poll(() => screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
  })

  it('docks the product actions to the bottom of the screen', async () => {
    const { user } = renderApp(`/produkt/${product.slug}`)

    // One favorite toggle, on the photo, and a back button next to it.
    expect(
      await screen.findByRole('button', { name: `Dodaj ${product.name} do ulubionych` }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Wróć' })).toBeInTheDocument()
    // Color comes before the description on phones; specs are one accordion section.
    expect(screen.getByRole('button', { name: /Wymiary, materiał, dostawa/ })).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: product.colors[1]!.name }))
    await user.click(screen.getByRole('button', { name: 'Zwiększ ilość' }))
    await user.click(screen.getByRole('button', { name: `Dodaj ${product.name} do koszyka` }))

    expect(useCartStore.getState().lines).toEqual([
      { productId: product.id, colorId: product.colors[1]!.id, quantity: 2 },
    ])
  })

  it('keeps the cart total and checkout button in the bottom bar', async () => {
    useCartStore.getState().addItem({ productId: product.id, colorId: product.colors[0].id }, 2)
    const { user, router } = renderApp('/koszyk')

    const row = (await screen.findByRole('heading', { name: product.name })).closest('li')!
    expect(
      within(row).getByText(`${formatProductNumber(product.number)} · ${product.colors[0].name}`),
    ).toBeInTheDocument()

    const summary = screen.getByRole('complementary', { name: 'Podsumowanie' })
    expect(within(summary).queryByRole('button', { name: /Przejdź do płatności/ })).toBeNull()
    await user.click(screen.getByRole('button', { name: /Przejdź do płatności/ }))
    expect(router.state.location.pathname).toBe('/koszyk/dane')
  })

  it('shows account tabs as chips and moves logging out to the bottom', async () => {
    await signUpCustomer()
    await api.post('/orders', {
      items: [{ productId: product.id, colorId: product.colors[0].id, quantity: 1 }],
      paymentMethod: 'blik',
      shipping: {
        fullName: 'Ola Nowak',
        street: 'Spokojna 7',
        postalCode: '00-001',
        city: 'Warszawa',
        phone: '600100200',
      },
    })
    const { user } = renderApp('/konto')

    const tabs = await screen.findByRole('navigation', { name: 'Konto' })
    expect(within(tabs).getByRole('link', { name: 'Dane' })).toBeInTheDocument()
    expect(within(tabs).queryByRole('button', { name: 'Wyloguj się' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Wyloguj się' })).toBeInTheDocument()

    await user.click(await screen.findByRole('button', { name: 'Opłać teraz' }))
    expect(await screen.findByText('Opłacone')).toBeInTheDocument()
  })
})

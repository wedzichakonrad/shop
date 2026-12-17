import { CATALOG } from '@lumora/shared'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useCartStore } from '@/features/cart/store'
import { renderApp } from '@/test/renderApp'

const product = CATALOG.find((item) => item.stock > 5)!

describe('App', () => {
  it('renders the home page hero', () => {
    renderApp('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Spokój/)
  })

  it('shows a 404 page for unknown routes', () => {
    renderApp('/to-nie-istnieje')
    expect(screen.getByRole('heading', { name: /nie znaleźliśmy/i })).toBeInTheDocument()
  })

  it('shows a 404 page for an unknown product', async () => {
    renderApp('/produkt/nieznany')
    expect(await screen.findByText('404')).toBeInTheDocument()
  })

  it('adds a product to the cart and shows it in the drawer', async () => {
    const { user } = renderApp(`/produkt/${product.slug}`)

    expect(await screen.findByRole('heading', { level: 1, name: product.name })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Zwiększ ilość' }))
    await user.click(screen.getByRole('button', { name: `Dodaj ${product.name} do koszyka` }))

    const drawer = await screen.findByRole('dialog', { name: 'Koszyk' })
    expect(within(drawer).getByRole('heading', { name: product.name })).toBeInTheDocument()
    expect(within(drawer).getByRole('heading', { name: /Koszyk/ })).toHaveTextContent('(2)')
    expect(screen.getByRole('button', { name: /Otwórz koszyk, produktów: 2/ })).toBeInTheDocument()
  })

  it('adds the chosen color to the cart', async () => {
    const colorful = CATALOG.find((item) => item.stock > 0 && item.colors.length > 1)!
    const second = colorful.colors[1]!
    const { user } = renderApp(`/produkt/${colorful.slug}`)

    await user.click(await screen.findByRole('radio', { name: second.name }))
    expect(screen.getByText(second.name, { selector: 'span' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: `Dodaj ${colorful.name} do koszyka` }))

    const drawer = await screen.findByRole('dialog', { name: 'Koszyk' })
    expect(within(drawer).getByText(new RegExp(second.name))).toBeInTheDocument()
    expect(useCartStore.getState().lines).toEqual([
      { productId: colorful.id, colorId: second.id, quantity: 1 },
    ])
  })

  it('finds products with the search dialog', async () => {
    const { user, router } = renderApp('/')
    await user.click(screen.getByRole('button', { name: 'Szukaj produktów' }))
    await user.type(await screen.findByRole('combobox', { name: 'Szukaj produktu' }), product.name)
    await user.keyboard('{Enter}')
    await expect.poll(() => router.state.location.pathname).toBe(`/produkt/${product.slug}`)
  })

  it('disables buying sold-out products', async () => {
    const soldOut = CATALOG.find((item) => item.stock === 0)!
    renderApp(`/produkt/${soldOut.slug}`)
    expect(await screen.findByText('Chwilowo wyprzedane')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: `Dodaj ${soldOut.name} do koszyka` })).toBeDisabled()
  })

  it('closes the cart drawer with Escape', async () => {
    const { user } = renderApp('/')
    await user.click(screen.getByRole('button', { name: /Otwórz koszyk/ }))
    expect(await screen.findByText('Twój koszyk jest pusty')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await expect.poll(() => screen.queryByRole('dialog')).toBeNull()
  })
})

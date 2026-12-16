import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PRODUCTS } from '@/features/products/data'
import { renderApp } from '@/test/renderWithRouter'

describe('App', () => {
  it('renders the home page hero', () => {
    renderApp('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Spokój/)
  })

  it('shows a 404 page for unknown routes', () => {
    renderApp('/to-nie-istnieje')
    expect(screen.getByRole('heading', { name: /nie znaleźliśmy/i })).toBeInTheDocument()
  })

  it('shows a 404 page for an unknown product', () => {
    renderApp('/produkt/nieznany')
    expect(screen.getByText('404')).toBeInTheDocument()
  })

  it('adds a product to the cart and shows it in the drawer', async () => {
    const product = PRODUCTS[0]!
    const { user } = renderApp(`/produkt/${product.slug}`)

    expect(screen.getByRole('heading', { level: 1, name: product.name })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Zwiększ ilość' }))
    await user.click(screen.getByRole('button', { name: `Dodaj ${product.name} do koszyka` }))

    const drawer = await screen.findByRole('dialog', { name: 'Koszyk' })
    expect(within(drawer).getByRole('heading', { name: product.name })).toBeInTheDocument()
    expect(within(drawer).getByRole('heading', { name: /Koszyk/ })).toHaveTextContent('(2)')
    expect(screen.getByRole('button', { name: /Otwórz koszyk, produktów: 2/ })).toBeInTheDocument()
  })

  it('closes the cart drawer with Escape', async () => {
    const { user } = renderApp('/')
    await user.click(screen.getByRole('button', { name: /Otwórz koszyk/ }))
    expect(await screen.findByText('Twój koszyk jest pusty')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await expect.poll(() => screen.queryByRole('dialog')).toBeNull()
  })
})

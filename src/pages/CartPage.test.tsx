import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useCartStore } from '@/features/cart/store'
import { PRODUCTS } from '@/features/products/data'
import { renderApp } from '@/test/renderWithRouter'

describe('CartPage', () => {
  it('shows an empty state', () => {
    renderApp('/koszyk')
    expect(screen.getByText('Koszyk jest pusty')).toBeInTheDocument()
  })

  it('places an order and clears the cart', async () => {
    useCartStore.getState().addItem(PRODUCTS[0]!.id)
    const { user } = renderApp('/koszyk')

    expect(screen.getByRole('heading', { name: PRODUCTS[0]!.name })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Złóż zamówienie' }))

    expect(await screen.findByRole('heading', { name: 'Dziękujemy!' })).toBeInTheDocument()
    expect(useCartStore.getState().lines).toEqual([])
  })
})

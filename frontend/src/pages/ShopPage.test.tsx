import { CATALOG } from '@lumora/shared'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderApp } from '@/test/renderApp'

const productHeadings = () => screen.getAllByRole('heading', { level: 3 })

describe('ShopPage', () => {
  it('lists all products from the API', async () => {
    renderApp('/sklep')
    expect(await screen.findByText(`${CATALOG.length} produktów`)).toBeInTheDocument()
    expect(productHeadings()).toHaveLength(CATALOG.length)
  })

  it('filters by category and syncs it to the URL', async () => {
    const { user, router } = renderApp('/sklep')
    await screen.findByText(`${CATALOG.length} produktów`)
    await user.click(screen.getByRole('radio', { name: 'Zapachy' }))

    expect(router.state.location.search).toBe('?kategoria=zapachy')
    expect(screen.getByRole('radio', { name: 'Zapachy' })).toHaveAttribute('aria-checked', 'true')
    const expected = CATALOG.filter((product) => product.category === 'zapachy').length
    await expect.poll(() => productHeadings().length).toBe(expected)
  })

  it('reads the initial category from the URL', () => {
    renderApp('/sklep?kategoria=tekstylia')
    expect(screen.getByRole('radio', { name: 'Tekstylia' })).toHaveAttribute('aria-checked', 'true')
  })

  it('shows an empty state when the search has no results', async () => {
    const { user } = renderApp('/sklep')
    await screen.findByText(`${CATALOG.length} produktów`)
    await user.type(screen.getByRole('searchbox', { name: 'Szukaj produktów' }), 'xyzxyz')

    expect(await screen.findByText('Nic tu nie ma')).toBeInTheDocument()
    expect(screen.getByText('0 produktów')).toBeInTheDocument()
  })
})

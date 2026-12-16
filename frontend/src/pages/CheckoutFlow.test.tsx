import { CATALOG, type OrderDetail } from '@lumora/shared'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useCartStore } from '@/features/cart/store'
import { api } from '@/lib/api'
import { customer, renderApp, signInAsShop, signUpCustomer } from '@/test/renderApp'

const product = CATALOG.find((item) => item.stock > 5)!

describe('checkout', () => {
  it('shows an empty cart', async () => {
    renderApp('/koszyk')
    expect(await screen.findByText('Koszyk jest pusty')).toBeInTheDocument()
  })

  it('asks guests to log in and brings them back to the cart', async () => {
    useCartStore.getState().addItem(product.id)
    const { user, router } = renderApp('/koszyk')

    const prompt = (await screen.findByRole('heading', { name: 'Prawie gotowe' })).parentElement!
    await user.click(within(prompt).getByRole('link', { name: 'Zaloguj się' }))
    expect(router.state.location.pathname).toBe('/logowanie')

    await signUpCustomer()
    await user.type(screen.getByLabelText('E-mail'), customer.email)
    await user.type(screen.getByLabelText('Hasło'), customer.password)
    await user.click(screen.getByRole('button', { name: 'Zaloguj się' }))

    await expect.poll(() => router.state.location.pathname).toBe('/koszyk')
    expect(await screen.findByRole('form', { name: 'Dane do zamówienia' })).toBeInTheDocument()
  })

  it('validates the address, places an order and shows its status', async () => {
    await signUpCustomer()
    useCartStore.getState().addItem(product.id, 2)
    const { user, router } = renderApp('/koszyk')

    const form = await screen.findByRole('form', { name: 'Dane do zamówienia' })
    await user.click(within(form).getByRole('button', { name: /Zamawiam/ }))
    expect(await within(form).findByText('Kod pocztowy w formacie 00-000')).toBeInTheDocument()

    await user.type(within(form).getByLabelText('Ulica i numer'), 'Spokojna 7/3')
    await user.type(within(form).getByLabelText('Kod pocztowy'), '00-001')
    await user.type(within(form).getByLabelText('Miasto'), 'Warszawa')
    await user.type(within(form).getByLabelText('Telefon'), '600100200')
    await user.click(within(form).getByLabelText('Przelew tradycyjny'))
    await user.click(within(form).getByRole('button', { name: /Zamawiam/ }))

    expect(await screen.findByText('Dziękujemy za zamówienie!')).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/konto\/zamowienia\/\d+$/)
    expect(screen.getAllByText('Oczekuje na płatność').length).toBeGreaterThan(0)
    expect(screen.getByText('Przelew tradycyjny')).toBeInTheDocument()
    expect(useCartStore.getState().lines).toEqual([])
  })

  it('lets the customer cancel a pending order', async () => {
    await signUpCustomer()
    useCartStore.getState().addItem(product.id)
    const { user } = renderApp('/koszyk')

    const form = await screen.findByRole('form', { name: 'Dane do zamówienia' })
    await user.type(within(form).getByLabelText('Ulica i numer'), 'Spokojna 7')
    await user.type(within(form).getByLabelText('Kod pocztowy'), '00-001')
    await user.type(within(form).getByLabelText('Miasto'), 'Warszawa')
    await user.type(within(form).getByLabelText('Telefon'), '600100200')
    await user.click(within(form).getByRole('button', { name: /Zamawiam/ }))

    await user.click(await screen.findByRole('button', { name: 'Anuluj zamówienie' }))
    await user.click(screen.getByRole('button', { name: 'Tak, anuluj' }))

    expect(await screen.findByText('To zamówienie zostało anulowane.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Anuluj zamówienie' })).not.toBeInTheDocument()
  })
})

describe('accounts', () => {
  it('registers a new customer', async () => {
    const { user, router } = renderApp('/rejestracja')
    await user.type(screen.getByLabelText('Imię'), 'Ola')
    await user.type(screen.getByLabelText('E-mail'), 'nowa@example.com')
    await user.type(screen.getByLabelText('Hasło'), 'bardzo-tajne-haslo')
    await user.click(screen.getByRole('button', { name: 'Załóż konto' }))

    expect(await screen.findByRole('heading', { name: /Cześć, Ola/ })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/konto')
    expect(await screen.findByText('Nie masz jeszcze zamówień')).toBeInTheDocument()
  })

  it('shows server-side errors on the right field', async () => {
    await signUpCustomer()
    await api.post('/auth/logout')
    const { user } = renderApp('/rejestracja')
    await user.type(screen.getByLabelText('Imię'), 'Ola')
    await user.type(screen.getByLabelText('E-mail'), customer.email)
    await user.type(screen.getByLabelText('Hasło'), 'bardzo-tajne-haslo')
    await user.click(screen.getByRole('button', { name: 'Załóż konto' }))

    expect(await screen.findByText('Ten adres e-mail jest już zajęty')).toBeInTheDocument()
  })

  it('rejects a wrong password', async () => {
    await signUpCustomer()
    await api.post('/auth/logout')
    const { user } = renderApp('/logowanie')
    await user.type(screen.getByLabelText('E-mail'), customer.email)
    await user.type(screen.getByLabelText('Hasło'), 'zle-haslo')
    await user.click(screen.getByRole('button', { name: 'Zaloguj się' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Nieprawidłowy e-mail lub hasło')
  })

  it('redirects guests away from the account page', async () => {
    const { router } = renderApp('/konto')
    await expect.poll(() => router.state.location.pathname).toBe('/logowanie')
    expect(router.state.location.search).toBe('?next=%2Fkonto')
  })

  it('keeps customers out of the shop panel', async () => {
    await signUpCustomer()
    const { router } = renderApp('/panel')
    await expect.poll(() => router.state.location.pathname).toBe('/konto')
  })
})

describe('shop panel', () => {
  it('moves a customer order through its statuses', async () => {
    await signUpCustomer()
    const { order } = await api.post<{ order: OrderDetail }>('/orders', {
      items: [{ productId: product.id, quantity: 1 }],
      paymentMethod: 'blik',
      shipping: {
        fullName: 'Ola Nowak',
        street: 'Spokojna 7',
        postalCode: '00-001',
        city: 'Warszawa',
        phone: '600100200',
      },
    })
    await api.post('/auth/logout')
    await signInAsShop()

    const { user } = renderApp('/panel')
    await user.click(await screen.findByRole('link', { name: new RegExp(order.number) }))

    await user.type(await screen.findByLabelText('Notatka (opcjonalnie)'), 'Wpłata zaksięgowana')
    expect(screen.getByRole('link', { name: customer.email })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Oznacz jako opłacone' }))

    expect(await screen.findByRole('button', { name: 'Rozpocznij realizację' })).toBeInTheDocument()
    expect(screen.getByText(/Wpłata zaksięgowana/)).toBeInTheDocument()
    expect(screen.getAllByText('Opłacone').length).toBeGreaterThan(0)
  })

  it('shows contact messages sent from the contact page', async () => {
    const { user, unmount } = renderApp('/kontakt')
    await user.type(screen.getByLabelText('Imię'), 'Jan')
    await user.type(screen.getByLabelText('E-mail'), 'jan@example.com')
    await user.click(screen.getByLabelText('Współpraca'))
    await user.type(
      screen.getByLabelText('Wiadomość'),
      'Szukamy ceramiki do kawiarni na Mokotowie.',
    )
    await user.click(screen.getByRole('button', { name: 'Wyślij wiadomość' }))
    expect(await screen.findByText('Wiadomość wysłana')).toBeInTheDocument()
    unmount()

    await signInAsShop()
    renderApp('/panel/wiadomosci')
    expect(
      await screen.findByText('Szukamy ceramiki do kawiarni na Mokotowie.'),
    ).toBeInTheDocument()
    expect(screen.getByText('jan@example.com')).toBeInTheDocument()
  })
})

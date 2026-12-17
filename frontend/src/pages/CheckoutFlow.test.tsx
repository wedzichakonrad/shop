import { CATALOG, type CreatedOrder } from '@lumora/shared'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useCartStore } from '@/features/cart/store'
import { api } from '@/lib/api'
import { customer, renderApp, signInAsShop, signUpCustomer } from '@/test/renderApp'

const product = CATALOG.find((item) => item.stock > 5)!

const addToCart = (quantity = 1) => {
  useCartStore
    .getState()
    .addItem({ productId: product.id, colorId: product.colors[0].id }, quantity)
}

type User = ReturnType<typeof renderApp>['user']

async function fillAddress(user: User, form: HTMLElement) {
  await user.type(within(form).getByLabelText('Ulica i numer'), 'Spokojna 7/3')
  await user.type(within(form).getByLabelText('Kod pocztowy'), '00001')
  await user.type(within(form).getByLabelText('Miasto'), 'Warszawa')
  await user.type(within(form).getByLabelText('Telefon'), '600100200')
}

const placeOrderButton = () => screen.getByRole('button', { name: /Zamawiam i płacę/ })

describe('checkout', () => {
  it('shows an empty cart', async () => {
    renderApp('/koszyk')
    expect(await screen.findByText('Koszyk jest pusty')).toBeInTheDocument()
  })

  it('lets a guest order, open the order from its link and pay', async () => {
    addToCart(2)
    const { user, router } = renderApp('/koszyk')

    await user.click(await screen.findByRole('button', { name: /Przejdź do płatności/ }))
    const form = await screen.findByRole('form', { name: 'Dane do zamówienia' })
    await user.click(within(form).getByRole('button', { name: /Dalej: płatność/ }))
    expect(await within(form).findByText('Podaj poprawny adres e-mail')).toBeInTheDocument()
    expect(within(form).getByText('Kod pocztowy w formacie 00-000')).toBeInTheDocument()

    await user.type(within(form).getByLabelText('E-mail'), 'gosc@example.com')
    await user.type(within(form).getByLabelText('Imię i nazwisko'), 'Gość Testowy')
    await fillAddress(user, form)
    await user.click(within(form).getByRole('button', { name: /Dalej: płatność/ }))

    expect(await screen.findByText(/00-001 Warszawa/)).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Przelew tradycyjny/ }))
    await user.click(placeOrderButton())

    expect(await screen.findByText('Dziękujemy za zamówienie!')).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/zamowienie\/\d+$/)
    expect(router.state.location.search).toMatch(/^\?token=/)
    expect(useCartStore.getState().lines).toEqual([])

    await user.click(screen.getByRole('button', { name: 'Opłać teraz' }))
    expect(
      await screen.findByText('Płatność online przyjęta', { exact: false }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Opłać teraz' })).not.toBeInTheDocument()
  })

  it('applies a discount code and saves the address for a customer', async () => {
    await signUpCustomer()
    addToCart()
    const { user, router } = renderApp('/koszyk')

    await user.type(await screen.findByRole('textbox', { name: 'Kod rabatowy' }), 'nie-ma')
    await user.click(screen.getByRole('button', { name: 'Użyj' }))
    expect(await screen.findByText('Nie znamy takiego kodu')).toBeInTheDocument()

    await user.clear(screen.getByRole('textbox', { name: 'Kod rabatowy' }))
    await user.type(screen.getByRole('textbox', { name: 'Kod rabatowy' }), 'zima10')
    await user.click(screen.getByRole('button', { name: 'Użyj' }))
    expect(await screen.findByText('ZIMA10')).toBeInTheDocument()
    expect(screen.getByText('Rabat')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Przejdź do płatności/ }))
    const form = await screen.findByRole('form', { name: 'Dane do zamówienia' })
    expect(within(form).queryByLabelText('E-mail')).not.toBeInTheDocument()
    expect(within(form).getByLabelText('Imię i nazwisko')).toHaveValue(customer.name)
    await fillAddress(user, form)
    await user.click(within(form).getByLabelText('Zapisz ten adres na koncie'))
    await user.click(within(form).getByRole('button', { name: /Dalej: płatność/ }))
    await user.click(await screen.findByRole('button', { name: /Zamawiam i płacę/ }))

    expect(await screen.findByText('Dziękujemy za zamówienie!')).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/konto\/zamowienia\/\d+$/)
    expect(screen.getByText('Rabat (ZIMA10)')).toBeInTheDocument()
    await expect
      .poll(async () => (await api.get<{ addresses: unknown[] }>('/account/addresses')).addresses)
      .toHaveLength(1)
  })

  it('brings guests back to checkout after logging in', async () => {
    addToCart()
    const { user, router } = renderApp('/koszyk')

    const summary = await screen.findByRole('complementary', { name: 'Podsumowanie' })
    await user.click(within(summary).getByRole('link', { name: 'Zaloguj się' }))
    expect(router.state.location.pathname).toBe('/logowanie')

    await signUpCustomer()
    await api.post('/auth/logout')
    await user.type(screen.getByLabelText('E-mail'), customer.email)
    await user.type(screen.getByLabelText('Hasło'), customer.password)
    await user.click(screen.getByRole('button', { name: 'Zaloguj się' }))

    await expect.poll(() => router.state.location.pathname).toBe('/koszyk/dane')
    expect(await screen.findByRole('form', { name: 'Dane do zamówienia' })).toBeInTheDocument()
  })

  it('lets the customer cancel a pending order', async () => {
    await signUpCustomer()
    addToCart()
    const { user } = renderApp('/koszyk/dane')

    const form = await screen.findByRole('form', { name: 'Dane do zamówienia' })
    await fillAddress(user, form)
    await user.click(within(form).getByRole('button', { name: /Dalej: płatność/ }))
    await user.click(await screen.findByRole('radio', { name: /Za pobraniem/ }))
    await user.click(placeOrderButton())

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

    expect(await screen.findByRole('heading', { level: 1, name: /Cześć, Ola/ })).toBeInTheDocument()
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

  it('updates personal data from the account', async () => {
    await signUpCustomer()
    const { user } = renderApp('/konto/dane')
    const form = await screen.findByRole('form', { name: 'Dane osobowe' })
    await user.clear(within(form).getByLabelText('Imię'))
    await user.type(within(form).getByLabelText('Imię'), 'Aleksandra')
    await user.click(within(form).getByRole('button', { name: 'Zapisz zmiany' }))

    expect(await within(form).findByText('Zapisano zmiany.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cześć, Aleksandra.')
  })

  it('adds a saved address and makes the first one default', async () => {
    await signUpCustomer()
    const { user } = renderApp('/konto/adresy')
    await user.click(await screen.findByRole('button', { name: 'Dodaj adres' }))
    const form = screen.getByRole('form', { name: 'Nowy adres' })
    await user.type(within(form).getByLabelText('Nazwa adresu'), 'Dom')
    await user.type(within(form).getByLabelText('Imię i nazwisko'), 'Ola Nowak')
    await fillAddress(user, form)
    await user.click(within(form).getByRole('button', { name: 'Zapisz adres' }))

    expect(await screen.findByText('Domyślny')).toBeInTheDocument()
    expect(screen.getByText(/00-001 Warszawa/)).toBeInTheDocument()
  })

  it('keeps favorites from the product page in the account', async () => {
    await signUpCustomer()
    const { user, router } = renderApp(`/produkt/${product.slug}`)
    await user.click(
      await screen.findByRole('button', { name: `Dodaj ${product.name} do ulubionych` }),
    )
    expect(
      await screen.findByRole('button', { name: `Usuń ${product.name} z ulubionych` }),
    ).toHaveAttribute('aria-pressed', 'true')

    await router.navigate('/konto/ulubione')
    const section = await screen.findByRole('region', { name: 'Ulubione' })
    expect(await within(section).findByRole('heading', { name: product.name })).toBeInTheDocument()
  })

  it('sends guests to log in when they try to save a favorite', async () => {
    const { user, router } = renderApp(`/produkt/${product.slug}`)
    await user.click(
      await screen.findByRole('button', { name: `Dodaj ${product.name} do ulubionych` }),
    )
    expect(router.state.location.pathname).toBe('/logowanie')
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
    const { order } = await api.post<CreatedOrder>('/orders', {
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

  it('marks guest orders in the order details', async () => {
    const { order } = await api.post<CreatedOrder>('/orders', {
      items: [{ productId: product.id, colorId: product.colors[0].id, quantity: 1 }],
      email: 'gosc@example.com',
      paymentMethod: 'cod',
      shipping: {
        fullName: 'Gość Testowy',
        street: 'Spokojna 7',
        postalCode: '00-001',
        city: 'Warszawa',
        phone: '600100200',
      },
    })
    await signInAsShop()
    renderApp(`/panel/zamowienia/${order.id}`)
    expect(await screen.findByText('Gość')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'gosc@example.com' })).toBeInTheDocument()
  })
})

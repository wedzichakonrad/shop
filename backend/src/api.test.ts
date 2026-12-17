import type {
  CreatedOrder,
  Discount,
  OrderDetail,
  OrderSummary,
  Product,
  PublicUser,
  SavedAddress,
} from '@lumora/shared'
import { CATALOG, FREE_SHIPPING_THRESHOLD, priceOrder, SHIPPING_COST } from '@lumora/shared'
import { beforeEach, describe, expect, it } from 'vitest'

import { createClient, createTestServer, TEST_ADMIN } from './testing.ts'

type Client = ReturnType<typeof createClient>
type Server = Awaited<ReturnType<typeof createTestServer>>

const shipping = {
  fullName: 'Ola Nowak',
  street: 'Spokojna 7/3',
  postalCode: '00-001',
  city: 'Warszawa',
  phone: '600 100 200',
}

const inStock = CATALOG.find((product) => product.stock >= 5)!
const soldOut = CATALOG.find((product) => product.stock === 0)!

let server: Server

beforeEach(async () => {
  server = await createTestServer()
})

async function registeredCustomer(email = 'ola@example.com') {
  const client = createClient(server.app)
  const response = await client.post<{ user: PublicUser }>('/api/auth/register', {
    name: 'Ola',
    email,
    password: 'bardzo-tajne-haslo',
  })
  expect(response.status).toBe(201)
  return client
}

async function shopAccount() {
  const client = createClient(server.app)
  const response = await client.post('/api/auth/login', {
    email: TEST_ADMIN.email,
    password: TEST_ADMIN.password,
  })
  expect(response.status).toBe(200)
  return client
}

const placeOrder = (
  client: Client,
  quantity = 1,
  productId = inStock.id,
  extra: Record<string, unknown> = {},
) => {
  const product = CATALOG.find((item) => item.id === productId)!
  return client.post<CreatedOrder>('/api/orders', {
    items: [{ productId, colorId: product.colors[0].id, quantity }],
    shipping,
    paymentMethod: 'blik',
    ...extra,
  })
}

const stockOf = async (client: Client, slug: string) =>
  (await client.get<{ product: Product }>(`/api/products/${slug}`)).body.product.stock

describe('products', () => {
  it('lists the catalog in order', async () => {
    const client = createClient(server.app)
    const { status, body } = await client.get<{ products: Product[] }>('/api/products')
    expect(status).toBe(200)
    expect(body.products.map((product) => product.id)).toEqual(CATALOG.map((product) => product.id))
  })

  it('returns 404 for unknown products', async () => {
    const { status, body } = await createClient(server.app).get('/api/products/nope')
    expect(status).toBe(404)
    expect(body).toEqual({ error: { message: 'Nie ma takiego produktu' } })
  })
})

describe('auth', () => {
  it('registers, keeps the session and logs out', async () => {
    const client = await registeredCustomer()

    const me = await client.get<{ user: PublicUser }>('/api/auth/me')
    expect(me.body.user).toMatchObject({ email: 'ola@example.com', role: 'customer' })
    expect(me.body.user).not.toHaveProperty('passwordHash')

    expect((await client.post('/api/auth/logout')).status).toBe(204)
    expect((await client.get('/api/auth/me')).status).toBe(401)
  })

  it('sets a hardened session cookie', async () => {
    const client = createClient(server.app)
    const response = await client.fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Ola',
        email: 'ola@example.com',
        password: 'bardzo-tajne-haslo',
      }),
    })
    expect(response.headers.get('set-cookie')).toMatch(/HttpOnly.*SameSite=Lax/i)
  })

  it('rejects duplicate e-mails with a field error', async () => {
    await registeredCustomer()
    const { status, body } = await createClient(server.app).post('/api/auth/register', {
      name: 'Inna Ola',
      email: 'OLA@example.com',
      password: 'bardzo-tajne-haslo',
    })
    expect(status).toBe(409)
    expect(body).toMatchObject({ error: { fields: { email: expect.any(String) as string } } })
  })

  it('validates input', async () => {
    const { status, body } = await createClient(server.app).post('/api/auth/register', {
      name: '',
      email: 'nie-email',
      password: '123',
    })
    expect(status).toBe(400)
    expect(Object.keys((body as { error: { fields: object } }).error.fields).sort()).toEqual([
      'email',
      'name',
      'password',
    ])
  })

  it('rejects a wrong password', async () => {
    await registeredCustomer()
    const { status } = await createClient(server.app).post('/api/auth/login', {
      email: 'ola@example.com',
      password: 'zle-haslo',
    })
    expect(status).toBe(401)
  })
})

describe('orders', () => {
  it('requires an e-mail from guests', async () => {
    const { status, body } = await placeOrder(createClient(server.app))
    expect(status).toBe(400)
    expect(body).toMatchObject({ error: { fields: { email: 'Podaj adres e-mail' } } })
  })

  it('creates an order with server-side prices and reserves stock', async () => {
    const client = await registeredCustomer()
    const before = await stockOf(client, inStock.slug)

    const { status, body } = await placeOrder(client, 2)

    expect(status).toBe(201)
    const subtotal = inStock.price * 2
    expect(body.order).toMatchObject({
      status: 'pending',
      number: expect.stringMatching(/^LUM-\d{4}-\d{5}$/) as string,
      subtotal,
      shippingCost: subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST,
      itemCount: 2,
      shipping,
      customer: { email: 'ola@example.com', name: 'Ola' },
      preview: { productId: inStock.id, colorId: inStock.colors[0].id },
    })
    expect(body.accessToken).toBeNull()
    expect(body.order.events).toHaveLength(1)
    expect(await stockOf(client, inStock.slug)).toBe(before - 2)
  })

  it('refuses to oversell', async () => {
    const client = await registeredCustomer()
    const { status, body } = await placeOrder(client, 1, soldOut.id)
    expect(status).toBe(409)
    expect(body).toMatchObject({
      error: { message: expect.stringContaining(soldOut.name) as string },
    })
  })

  it('does not leak orders between customers', async () => {
    const ola = await registeredCustomer()
    const { body } = await placeOrder(ola)
    const jan = await registeredCustomer('jan@example.com')

    expect((await jan.get(`/api/orders/${body.order.id}`)).status).toBe(404)
    expect((await jan.get<{ orders: OrderSummary[] }>('/api/orders')).body.orders).toEqual([])
    expect((await ola.get<{ orders: OrderSummary[] }>('/api/orders')).body.orders).toHaveLength(1)
  })

  it('lets the customer cancel a pending order and restocks', async () => {
    const client = await registeredCustomer()
    const before = await stockOf(client, inStock.slug)
    const { body } = await placeOrder(client, 3)

    const cancelled = await client.post<{ order: OrderDetail }>(
      `/api/orders/${body.order.id}/cancel`,
    )

    expect(cancelled.status).toBe(200)
    expect(cancelled.body.order.status).toBe('cancelled')
    expect(cancelled.body.order.events.map((event) => event.status)).toEqual([
      'pending',
      'cancelled',
    ])
    expect(await stockOf(client, inStock.slug)).toBe(before)
  })
})

describe('colors', () => {
  const colorful = CATALOG.find(
    (product) => product.colors.length > 1 && product.stock >= 4 && product.stock <= 18,
  )!
  const [first, second] = colorful.colors as unknown as [
    { id: string },
    { id: string; name: string },
  ]

  it('stores the chosen color and shares stock between colors', async () => {
    const client = await registeredCustomer()
    const { status, body } = await client.post<CreatedOrder>('/api/orders', {
      items: [
        { productId: colorful.id, colorId: first.id, quantity: 1 },
        { productId: colorful.id, colorId: second.id, quantity: 2 },
      ],
      shipping,
      paymentMethod: 'cod',
    })
    expect(status).toBe(201)
    expect(body.order.items[1]).toMatchObject({ colorId: second.id, colorName: second.name })
    expect(await stockOf(client, colorful.slug)).toBe(colorful.stock - 3)
  })

  it('rejects unknown colors', async () => {
    const client = await registeredCustomer()
    const { status } = await client.post('/api/orders', {
      items: [{ productId: colorful.id, colorId: 'tęcza', quantity: 1 }],
      shipping,
      paymentMethod: 'cod',
    })
    expect(status).toBe(400)
  })

  it('checks stock across colors of the same product', async () => {
    const client = await registeredCustomer()
    // More than the stock in total, although each line alone would fit.
    const perColor = Math.floor(colorful.stock / 2) + 1
    const { status } = await client.post('/api/orders', {
      items: [first, second].map((color) => ({
        productId: colorful.id,
        colorId: color.id,
        quantity: perColor,
      })),
      shipping,
      paymentMethod: 'cod',
    })
    expect(perColor).toBeLessThanOrEqual(colorful.stock)
    expect(status).toBe(409)
    expect(await stockOf(client, colorful.slug)).toBe(colorful.stock)
  })
})

describe('discounts', () => {
  it('looks codes up case-insensitively', async () => {
    const { status, body } = await createClient(server.app).get<{ discount: Discount }>(
      '/api/discounts/zima10',
    )
    expect(status).toBe(200)
    expect(body.discount).toMatchObject({ code: 'ZIMA10', kind: 'percent', value: 10 })
    expect((await createClient(server.app).get('/api/discounts/NIEMA')).status).toBe(404)
  })

  it('applies a code to the order total on the server', async () => {
    const client = await registeredCustomer()
    const { status, body } = await placeOrder(client, 1, inStock.id, { discountCode: 'zima10' })
    const expected = priceOrder(inStock.price, {
      code: 'ZIMA10',
      kind: 'percent',
      value: 10,
      minSubtotal: 0,
      description: '',
    })
    expect(status).toBe(201)
    expect(body.order).toMatchObject({
      discountCode: 'ZIMA10',
      discount: expected.discount,
      total: expected.total,
    })
  })

  it('rejects unknown codes and codes below their minimum', async () => {
    const client = await registeredCustomer()
    const unknown = await placeOrder(client, 1, inStock.id, { discountCode: 'NIEMA' })
    expect(unknown.status).toBe(400)
    expect(unknown.body).toMatchObject({
      error: { fields: { discountCode: expect.any(String) as string } },
    })

    const cheap = CATALOG.filter((product) => product.stock > 0).toSorted(
      (a, b) => a.price - b.price,
    )[0]!
    expect(cheap.price).toBeLessThan(10000)
    const tooSmall = await placeOrder(client, 1, cheap.id, { discountCode: 'WITAJ20' })
    expect(tooSmall.status).toBe(400)
    expect(tooSmall.body).toMatchObject({ error: { message: 'Kod WITAJ20 działa od 100 zł' } })
  })
})

describe('guest checkout', () => {
  it('lets guests order, open the order with its token, and pay', async () => {
    const guest = createClient(server.app)
    const { status, body } = await placeOrder(guest, 1, inStock.id, {
      email: ' Gosc@Example.com ',
      paymentMethod: 'transfer',
    })
    expect(status).toBe(201)
    expect(body.accessToken).toEqual(expect.any(String))
    expect(body.order.customer).toEqual({
      id: null,
      name: shipping.fullName,
      email: 'gosc@example.com',
    })

    const id = body.order.id
    const token = body.accessToken!
    expect((await guest.get(`/api/orders/${id}`)).status).toBe(404)
    expect((await guest.get(`/api/orders/${id}?token=${'x'.repeat(43)}`)).status).toBe(404)
    expect((await guest.get(`/api/orders/${id}?token=${token}`)).status).toBe(200)

    const paid = await guest.post<{ order: OrderDetail }>(`/api/orders/${id}/pay?token=${token}`)
    expect(paid.body.order.status).toBe('paid')
    expect((await guest.post(`/api/orders/${id}/pay?token=${token}`)).status).toBe(409)

    const shop = await shopAccount()
    const list = await shop.get<{ orders: OrderSummary[] }>('/api/admin/orders')
    expect(list.body.orders[0]?.customer.email).toBe('gosc@example.com')
  })

  it('does not let a customer pay for cash on delivery online', async () => {
    const client = await registeredCustomer()
    const { body } = await placeOrder(client, 1, inStock.id, { paymentMethod: 'cod' })
    expect((await client.post(`/api/orders/${body.order.id}/pay`)).status).toBe(409)
  })
})

describe('account', () => {
  it('updates the profile and refuses an e-mail that is taken', async () => {
    await registeredCustomer('jan@example.com')
    const client = await registeredCustomer()
    const updated = await client.patch<{ user: PublicUser }>('/api/account/profile', {
      name: 'Aleksandra',
      email: 'ALEKSANDRA@example.com',
    })
    expect(updated.body.user).toMatchObject({ name: 'Aleksandra', email: 'aleksandra@example.com' })

    const taken = await client.patch('/api/account/profile', {
      name: 'Ola',
      email: 'jan@example.com',
    })
    expect(taken.status).toBe(409)
  })

  it('changes the password after checking the current one', async () => {
    const client = await registeredCustomer()
    const other = createClient(server.app)
    await other.post('/api/auth/login', {
      email: 'ola@example.com',
      password: 'bardzo-tajne-haslo',
    })

    const wrong = await client.post('/api/account/password', {
      currentPassword: 'zle',
      newPassword: 'nowe-tajne-haslo',
    })
    expect(wrong.body).toMatchObject({
      error: { fields: { currentPassword: 'Nieprawidłowe hasło' } },
    })

    const ok = await client.post('/api/account/password', {
      currentPassword: 'bardzo-tajne-haslo',
      newPassword: 'nowe-tajne-haslo',
    })
    expect(ok.status).toBe(204)
    expect((await client.get('/api/auth/me')).status).toBe(200)
    expect((await other.get('/api/auth/me')).status).toBe(401)
    const relogin = await createClient(server.app).post('/api/auth/login', {
      email: 'ola@example.com',
      password: 'nowe-tajne-haslo',
    })
    expect(relogin.status).toBe(200)
  })

  it('keeps exactly one default address', async () => {
    const client = await registeredCustomer()
    const home = await client.post<{ address: SavedAddress }>('/api/account/addresses', {
      label: 'Dom',
      address: shipping,
    })
    expect(home.body.address.isDefault).toBe(true)

    const work = await client.post<{ address: SavedAddress }>('/api/account/addresses', {
      label: 'Praca',
      address: { ...shipping, street: 'Biurowa 1' },
      isDefault: true,
    })
    let list = await client.get<{ addresses: SavedAddress[] }>('/api/account/addresses')
    expect(list.body.addresses.map((address) => [address.label, address.isDefault])).toEqual([
      ['Praca', true],
      ['Dom', false],
    ])

    expect(
      (await client.fetch(`/api/account/addresses/${work.body.address.id}`, { method: 'DELETE' }))
        .status,
    ).toBe(204)
    list = await client.get<{ addresses: SavedAddress[] }>('/api/account/addresses')
    expect(list.body.addresses).toEqual([
      expect.objectContaining({ label: 'Dom', isDefault: true }),
    ])

    const stranger = await registeredCustomer('jan@example.com')
    const hijack = await stranger.fetch(`/api/account/addresses/${home.body.address.id}`, {
      method: 'DELETE',
    })
    expect(hijack.status).toBe(404)
  })

  it('stores favorites per user', async () => {
    const client = await registeredCustomer()
    const put = (id: string) => client.fetch(`/api/account/favorites/${id}`, { method: 'PUT' })
    expect((await put(inStock.id)).status).toBe(204)
    expect((await put(inStock.id)).status).toBe(204)
    expect((await put('nie-ma')).status).toBe(404)

    const list = await client.get<{ productIds: string[] }>('/api/account/favorites')
    expect(list.body.productIds).toEqual([inStock.id])
    await client.fetch(`/api/account/favorites/${inStock.id}`, { method: 'DELETE' })
    expect(
      (await client.get<{ productIds: string[] }>('/api/account/favorites')).body.productIds,
    ).toEqual([])
    expect((await createClient(server.app).get('/api/account/favorites')).status).toBe(401)
  })
})

describe('shop account', () => {
  it('is forbidden for customers', async () => {
    const client = await registeredCustomer()
    expect((await client.get('/api/admin/orders')).status).toBe(403)
    expect((await createClient(server.app).get('/api/admin/orders')).status).toBe(401)
  })

  it('walks an order through its lifecycle', async () => {
    const customer = await registeredCustomer()
    const { body } = await placeOrder(customer)
    const shop = await shopAccount()
    const path = `/api/admin/orders/${body.order.id}/status`

    for (const status of ['paid', 'processing', 'shipped', 'delivered']) {
      const response = await shop.patch<{ order: OrderDetail }>(path, { status })
      expect(response.status).toBe(200)
      expect(response.body.order.status).toBe(status)
    }

    const final = await customer.get<{ order: OrderDetail }>(`/api/orders/${body.order.id}`)
    expect(final.body.order.events).toHaveLength(5)
    expect((await customer.post(`/api/orders/${body.order.id}/cancel`)).status).toBe(403)
  })

  it('rejects invalid transitions', async () => {
    const { body } = await placeOrder(await registeredCustomer())
    const shop = await shopAccount()
    const response = await shop.patch(`/api/admin/orders/${body.order.id}/status`, {
      status: 'delivered',
    })
    expect(response.status).toBe(409)
  })

  it('lists and filters every order and reports stats', async () => {
    const ola = await registeredCustomer()
    await placeOrder(ola)
    const { body } = await placeOrder(await registeredCustomer('jan@example.com'))
    const shop = await shopAccount()
    await shop.patch(`/api/admin/orders/${body.order.id}/status`, { status: 'paid' })

    const all = await shop.get<{ orders: OrderSummary[] }>('/api/admin/orders')
    expect(all.body.orders).toHaveLength(2)
    const paid = await shop.get<{ orders: OrderSummary[] }>('/api/admin/orders?status=paid')
    expect(paid.body.orders.map((order) => order.customer.email)).toEqual(['jan@example.com'])

    const stats = await shop.get<{
      stats: { ordersByStatus: Record<string, number>; customers: number; revenue: number }
    }>('/api/admin/stats')
    expect(stats.body.stats).toMatchObject({
      ordersByStatus: { pending: 1, paid: 1, shipped: 0 },
      customers: 2,
      revenue: body.order.total,
    })
  })
})

describe('contact', () => {
  it('stores messages that only the shop can read', async () => {
    const visitor = createClient(server.app)
    const message = {
      name: 'Ola',
      email: 'ola@example.com',
      topic: 'product',
      message: 'Czy wazon Dune będzie dostępny w kolorze zielonym?',
    }
    expect((await visitor.post('/api/contact', message)).status).toBe(201)
    expect((await visitor.get('/api/admin/messages')).status).toBe(401)

    const shop = await shopAccount()
    const { body } = await shop.get<{ messages: unknown[] }>('/api/admin/messages')
    expect(body.messages).toEqual([expect.objectContaining(message)])
  })
})

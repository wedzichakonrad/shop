import type { OrderDetail, OrderSummary, Product, PublicUser } from '@lumora/shared'
import { CATALOG, FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from '@lumora/shared'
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

const placeOrder = (client: Client, quantity = 1, productId = inStock.id) =>
  client.post<{ order: OrderDetail }>('/api/orders', {
    items: [{ productId, quantity }],
    shipping,
    paymentMethod: 'blik',
  })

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
  it('requires a session', async () => {
    expect((await placeOrder(createClient(server.app))).status).toBe(401)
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
    })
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

import type {
  OrderDetail,
  OrderEvent,
  OrderItem,
  OrderStatus,
  OrderSummary,
  PaymentMethod,
  ShippingAddress,
} from '@lumora/shared'

import { type Database, now } from '../../db/database.ts'

interface OrderRow {
  id: number
  number: string
  user_id: number
  status: OrderStatus
  subtotal: number
  shipping_cost: number
  total: number
  payment_method: PaymentMethod
  shipping: string
  note: string | null
  created_at: string
  updated_at: string
  customer_name: string
  customer_email: string
  item_count: number
}

interface ItemRow {
  product_id: string
  product_name: string
  unit_price: number
  quantity: number
}

interface EventRow {
  status: OrderStatus
  note: string | null
  created_at: string
}

const SELECT_ORDER = `
  SELECT o.*, u.name AS customer_name, u.email AS customer_email,
    (SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE order_id = o.id) AS item_count
  FROM orders o JOIN users u ON u.id = o.user_id`

const toSummary = (row: OrderRow): OrderSummary => ({
  id: row.id,
  number: row.number,
  status: row.status,
  total: row.total,
  itemCount: row.item_count,
  createdAt: row.created_at,
  customer: { id: row.user_id, name: row.customer_name, email: row.customer_email },
})

export interface NewOrder {
  userId: number
  subtotal: number
  shippingCost: number
  paymentMethod: PaymentMethod
  shipping: ShippingAddress
  note: string | undefined
  items: readonly Omit<OrderItem, 'lineTotal'>[]
}

export function createOrdersRepository(db: Database) {
  const insertOrder = db.prepare(`
    INSERT INTO orders (user_id, status, subtotal, shipping_cost, total, payment_method, shipping, note, created_at, updated_at)
    VALUES (?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?)`)
  const setNumber = db.prepare('UPDATE orders SET number = ? WHERE id = ?')
  const insertItem = db.prepare(
    'INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)',
  )
  const insertEvent = db.prepare(
    'INSERT INTO order_events (order_id, status, note, actor_id, created_at) VALUES (?, ?, ?, ?, ?)',
  )
  const updateStatus = db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?')
  const byId = db.prepare(`${SELECT_ORDER} WHERE o.id = ?`)
  const byUser = db.prepare(`${SELECT_ORDER} WHERE o.user_id = ? ORDER BY o.id DESC`)
  const all = db.prepare(`${SELECT_ORDER} ORDER BY o.id DESC`)
  const byStatus = db.prepare(`${SELECT_ORDER} WHERE o.status = ? ORDER BY o.id DESC`)
  const itemsOf = db.prepare(
    'SELECT product_id, product_name, unit_price, quantity FROM order_items WHERE order_id = ? ORDER BY id',
  )
  const eventsOf = db.prepare(
    'SELECT status, note, created_at FROM order_events WHERE order_id = ? ORDER BY id',
  )
  const countByStatus = db.prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status')
  const revenue = db.prepare(
    "SELECT COALESCE(SUM(total), 0) AS revenue FROM orders WHERE status NOT IN ('pending', 'cancelled')",
  )

  const items = (orderId: number): OrderItem[] =>
    (itemsOf.all(orderId) as unknown as ItemRow[]).map((row) => ({
      productId: row.product_id,
      productName: row.product_name,
      unitPrice: row.unit_price,
      quantity: row.quantity,
      lineTotal: row.unit_price * row.quantity,
    }))

  const events = (orderId: number): OrderEvent[] =>
    (eventsOf.all(orderId) as unknown as EventRow[]).map((row) => ({
      status: row.status,
      note: row.note,
      createdAt: row.created_at,
    }))

  return {
    /** Inserts the order with its items and the initial event. Call inside a transaction. */
    insert(order: NewOrder, formatNumber: (id: number, createdAt: string) => string): number {
      const createdAt = now()
      const { lastInsertRowid } = insertOrder.run(
        order.userId,
        order.subtotal,
        order.shippingCost,
        order.subtotal + order.shippingCost,
        order.paymentMethod,
        JSON.stringify(order.shipping),
        order.note ?? null,
        createdAt,
        createdAt,
      )
      const id = Number(lastInsertRowid)
      setNumber.run(formatNumber(id, createdAt), id)
      for (const item of order.items) {
        insertItem.run(id, item.productId, item.productName, item.unitPrice, item.quantity)
      }
      insertEvent.run(id, 'pending', 'Zamówienie złożone', order.userId, createdAt)
      return id
    },
    setStatus(orderId: number, status: OrderStatus, actorId: number, note: string | null) {
      const at = now()
      updateStatus.run(status, at, orderId)
      insertEvent.run(orderId, status, note, actorId, at)
    },
    findById(id: number): OrderDetail | undefined {
      const row = byId.get(id) as OrderRow | undefined
      if (!row) return undefined
      return {
        ...toSummary(row),
        items: items(id),
        subtotal: row.subtotal,
        shippingCost: row.shipping_cost,
        paymentMethod: row.payment_method,
        shipping: JSON.parse(row.shipping) as ShippingAddress,
        note: row.note,
        events: events(id),
        updatedAt: row.updated_at,
      }
    },
    listForUser: (userId: number) => (byUser.all(userId) as unknown as OrderRow[]).map(toSummary),
    listAll(status?: OrderStatus) {
      const rows = status ? byStatus.all(status) : all.all()
      return (rows as unknown as OrderRow[]).map(toSummary)
    },
    countByStatus: () => countByStatus.all() as unknown as { status: OrderStatus; count: number }[],
    revenue: () => (revenue.get() as { revenue: number }).revenue,
  }
}

export type OrdersRepository = ReturnType<typeof createOrdersRepository>

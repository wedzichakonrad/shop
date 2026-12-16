import type { OrderStatus, PaymentMethod } from './orders.ts'
import type { ContactMessageInput, ShippingAddress } from './schemas.ts'

export type UserRole = 'customer' | 'admin'

export interface PublicUser {
  id: number
  email: string
  name: string
  role: UserRole
  createdAt: string
}

export interface OrderItem {
  productId: string
  productName: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface OrderEvent {
  status: OrderStatus
  note: string | null
  createdAt: string
}

export interface OrderSummary {
  id: number
  number: string
  status: OrderStatus
  total: number
  itemCount: number
  createdAt: string
  customer: { id: number; name: string; email: string }
}

export interface OrderDetail extends OrderSummary {
  items: OrderItem[]
  subtotal: number
  shippingCost: number
  paymentMethod: PaymentMethod
  shipping: ShippingAddress
  note: string | null
  events: OrderEvent[]
  updatedAt: string
}

export interface ContactMessage extends ContactMessageInput {
  id: number
  createdAt: string
}

export interface AdminStats {
  ordersByStatus: Record<OrderStatus, number>
  revenue: number
  customers: number
  messages: number
}

export interface ApiErrorBody {
  error: {
    message: string
    fields?: Record<string, string>
  }
}

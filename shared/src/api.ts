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
  colorId: string | null
  colorName: string | null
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
  paymentMethod: PaymentMethod
  createdAt: string
  /** `id` is null for guest orders. */
  customer: { id: number | null; name: string; email: string }
  /** First item, used for thumbnails in order lists. */
  preview: { productId: string; colorId: string | null } | null
}

export interface OrderDetail extends OrderSummary {
  items: OrderItem[]
  subtotal: number
  discount: number
  discountCode: string | null
  shippingCost: number
  shipping: ShippingAddress
  note: string | null
  events: OrderEvent[]
  updatedAt: string
}

/** Returned once, right after a guest places an order; lets them open it without an account. */
export interface CreatedOrder {
  order: OrderDetail
  accessToken: string | null
}

export interface SavedAddress {
  id: number
  label: string
  address: ShippingAddress
  isDefault: boolean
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

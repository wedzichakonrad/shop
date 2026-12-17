import { z } from 'zod'

import { ORDER_STATUSES, PAYMENT_METHODS } from './orders.ts'
import { MAX_QUANTITY } from './pricing.ts'

// Normalize first, then validate, so " Ola@Example.com " is accepted and stored as "ola@example.com".
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z
      .email({ error: 'Podaj poprawny adres e-mail' })
      .max(254, { error: 'Adres e-mail jest za długi' }),
  )

const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, { error: `${label} jest wymagane` })
    .max(max, { error: `${label} może mieć maksymalnie ${max} znaków` })

export const passwordSchema = z
  .string()
  .min(8, { error: 'Hasło musi mieć co najmniej 8 znaków' })
  .max(128, { error: 'Hasło może mieć maksymalnie 128 znaków' })

export const registerSchema = z.strictObject({
  name: requiredText('Imię', 80),
  email,
  password: passwordSchema,
})
export type RegisterInput = z.infer<typeof registerSchema>

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1, { error: 'Podaj hasło' }).max(128),
})
export type LoginInput = z.infer<typeof loginSchema>

export const shippingAddressSchema = z.strictObject({
  fullName: requiredText('Imię i nazwisko', 120),
  street: requiredText('Ulica', 160),
  // Accepts "00001" as well as "00-001" and always stores the dashed form.
  postalCode: z
    .string()
    .trim()
    .transform((value) => value.replace(/^(\d{2})\s*-?\s*(\d{3})$/, '$1-$2'))
    .pipe(z.string().regex(/^\d{2}-\d{3}$/, { error: 'Kod pocztowy w formacie 00-000' })),
  city: requiredText('Miasto', 80),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{9,20}$/, { error: 'Podaj poprawny numer telefonu' }),
})
export type ShippingAddress = z.infer<typeof shippingAddressSchema>

export const orderItemInputSchema = z.strictObject({
  productId: z.string().min(1).max(64),
  colorId: z.string().min(1).max(64),
  quantity: z.int().min(1).max(MAX_QUANTITY),
})

export const discountCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .pipe(
    z
      .string()
      .min(1, { error: 'Wpisz kod rabatowy' })
      .max(32, { error: 'Kod jest za długi' })
      .regex(/^[A-Z0-9-]+$/, { error: 'Kod może zawierać tylko litery i cyfry' }),
  )

export const createOrderSchema = z.strictObject({
  items: z
    .array(orderItemInputSchema)
    .min(1, { error: 'Koszyk jest pusty' })
    .max(50)
    .refine(
      (items) =>
        new Set(items.map((item) => `${item.productId}:${item.colorId}`)).size === items.length,
      { error: 'Produkty w zamówieniu nie mogą się powtarzać' },
    ),
  /** Required for guest checkout; ignored when the customer is logged in. */
  email: email.optional(),
  shipping: shippingAddressSchema,
  paymentMethod: z.enum(PAYMENT_METHODS),
  discountCode: discountCodeSchema.optional(),
  note: z.string().trim().max(500).optional(),
})
export type CreateOrderInput = z.infer<typeof createOrderSchema>

export const updateProfileSchema = z.strictObject({
  name: requiredText('Imię', 80),
  email,
})
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>

export const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1, { error: 'Podaj obecne hasło' }).max(128),
  newPassword: passwordSchema,
})
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

export const savedAddressSchema = z.strictObject({
  label: requiredText('Nazwa adresu', 40),
  address: shippingAddressSchema,
  isDefault: z.boolean().default(false),
})
export type SavedAddressInput = z.input<typeof savedAddressSchema>

export const orderAccessQuerySchema = z.object({
  token: z.string().min(16).max(128).optional(),
})

export const updateOrderStatusSchema = z.strictObject({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(300).optional(),
})
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>

export const orderListQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
})

export const contactMessageSchema = z.strictObject({
  name: requiredText('Imię', 80),
  email,
  topic: z.enum(['order', 'product', 'collaboration', 'other']),
  message: z
    .string()
    .trim()
    .min(10, { error: 'Wiadomość musi mieć co najmniej 10 znaków' })
    .max(2000, { error: 'Wiadomość może mieć maksymalnie 2000 znaków' }),
})
export type ContactMessageInput = z.infer<typeof contactMessageSchema>

export const CONTACT_TOPIC_LABELS: Record<ContactMessageInput['topic'], string> = {
  order: 'Moje zamówienie',
  product: 'Pytanie o produkt',
  collaboration: 'Współpraca',
  other: 'Inne',
}

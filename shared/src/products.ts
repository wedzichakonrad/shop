export const CATEGORIES = ['ceramika', 'oswietlenie', 'tekstylia', 'zapachy'] as const

export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  ceramika: 'Ceramika',
  oswietlenie: 'Oświetlenie',
  tekstylia: 'Tekstylia',
  zapachy: 'Zapachy',
}

export type ProductShape = 'sphere' | 'arch' | 'ring' | 'pill' | 'stack'

export type Palette = readonly [from: string, to: string, accent: string]

export interface ProductColor {
  id: string
  name: string
  palette: Palette
}

export interface ProductSpecs {
  dimensions: string
  material: string
  workshop: string
}

export interface Product {
  id: string
  /** Catalog number shown as N°001. */
  number: number
  slug: string
  name: string
  tagline: string
  description: string
  category: Category
  /** Price in grosze to avoid floating point errors. */
  price: number
  rating: number
  isNew: boolean
  stock: number
  shape: ProductShape
  /** Available finishes; the first one is the default. Never empty. */
  colors: readonly [ProductColor, ...ProductColor[]]
  specs: ProductSpecs
  care: string
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating'

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.some((category) => category === value)
}

/** Resolves a color id to one of the product's colors, falling back to the default one. */
export function findColor(product: Pick<Product, 'colors'>, colorId?: string | null): ProductColor {
  return product.colors.find((color) => color.id === colorId) ?? product.colors[0]
}

export const formatProductNumber = (number: number) => `N°${String(number).padStart(3, '0')}`

export const SHIPPING_TIME = '1–2 dni robocze'
export const RETURN_DAYS = 30

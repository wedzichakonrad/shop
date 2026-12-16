export const CATEGORIES = ['ceramika', 'oswietlenie', 'tekstylia', 'zapachy'] as const

export type Category = (typeof CATEGORIES)[number]

export type ProductShape = 'sphere' | 'arch' | 'ring' | 'pill' | 'stack'

export interface Product {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  category: Category
  /** Price in grosze to avoid floating point errors. */
  price: number
  rating: number
  isNew?: boolean
  palette: readonly [from: string, to: string, accent: string]
  shape: ProductShape
  details: readonly string[]
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating'

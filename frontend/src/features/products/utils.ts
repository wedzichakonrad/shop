import { type Category, CATEGORY_LABELS, type Product, type SortOption } from '@lumora/shared'

export interface ProductQuery {
  category: Category | 'all'
  search: string
  sort: SortOption
}

const sorters: Record<SortOption, ((a: Product, b: Product) => number) | null> = {
  featured: null,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
}

function normalize(value: string) {
  return value
    .toLocaleLowerCase('pl')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l')
    .trim()
}

export function queryProducts(products: readonly Product[], query: ProductQuery): Product[] {
  const needle = normalize(query.search)

  const filtered = products.filter((product) => {
    const matchesCategory = query.category === 'all' || product.category === query.category
    const matchesSearch =
      needle === '' ||
      normalize(product.name).includes(needle) ||
      normalize(product.tagline).includes(needle) ||
      normalize(CATEGORY_LABELS[product.category]).includes(needle)
    return matchesCategory && matchesSearch
  })

  const sorter = sorters[query.sort]
  return sorter ? filtered.toSorted(sorter) : filtered
}

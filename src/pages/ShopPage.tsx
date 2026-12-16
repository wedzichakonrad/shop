import { AnimatePresence, motion } from 'motion/react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { CategoryFilter } from '@/features/products/components/CategoryFilter'
import { ProductGrid } from '@/features/products/components/ProductGrid'
import { PRODUCTS } from '@/features/products/data'
import { CATEGORIES, type Category, type SortOption } from '@/features/products/types'
import { queryProducts } from '@/features/products/utils'
import { pluralize } from '@/lib/format'

const SORT_OPTIONS: readonly { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Polecane' },
  { value: 'price-asc', label: 'Cena: rosnąco' },
  { value: 'price-desc', label: 'Cena: malejąco' },
  { value: 'rating', label: 'Najlepiej oceniane' },
]

const isCategory = (value: string | null): value is Category =>
  CATEGORIES.some((category) => category === value)

const isSortOption = (value: string | null): value is SortOption =>
  SORT_OPTIONS.some((option) => option.value === value)

export function ShopPage() {
  const [params, setParams] = useSearchParams()

  const rawCategory = params.get('kategoria')
  const rawSort = params.get('sort')
  const category = isCategory(rawCategory) ? rawCategory : 'all'
  const sort = isSortOption(rawSort) ? rawSort : 'featured'
  const search = params.get('q') ?? ''

  const products = useMemo(
    () => queryProducts(PRODUCTS, { category, sort, search }),
    [category, sort, search],
  )

  const updateParam = (key: string, value: string, defaultValue: string) => {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value === defaultValue) next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return (
    <div className="container-page">
      <header className="py-12">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-6xl tracking-tight sm:text-8xl"
        >
          Kolekcja
        </motion.h1>
        <p className="mt-4 text-muted" aria-live="polite">
          {products.length} {pluralize(products.length, ['produkt', 'produkty', 'produktów'])}
        </p>
      </header>

      <div className="sticky top-24 z-30 mb-10 flex flex-col gap-4 rounded-3xl bg-canvas/80 py-3 backdrop-blur-lg lg:flex-row lg:items-center lg:justify-between">
        <CategoryFilter
          value={category}
          onChange={(value) => {
            updateParam('kategoria', value, 'all')
          }}
        />
        <div className="flex gap-3">
          <label className="relative flex-1">
            <span className="sr-only">Szukaj produktów</span>
            <Icon
              name="search"
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={search}
              placeholder="Szukaj…"
              onChange={(event) => {
                updateParam('q', event.target.value, '')
              }}
              className="h-11 w-full rounded-full bg-surface pr-4 pl-10 text-sm ring-1 ring-line outline-none focus:ring-ink lg:w-56"
            />
          </label>
          <label>
            <span className="sr-only">Sortuj</span>
            <select
              value={sort}
              onChange={(event) => {
                updateParam('sort', event.target.value, 'featured')
              }}
              className="h-11 cursor-pointer rounded-full bg-surface px-4 text-sm ring-1 ring-line outline-none focus:ring-ink"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {products.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border border-dashed border-line py-24 text-center"
          >
            <p className="font-display text-2xl">Nic tu nie ma</p>
            <p className="mt-2 text-muted">Spróbuj innej frazy lub kategorii.</p>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ProductGrid products={products} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

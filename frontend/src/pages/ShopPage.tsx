import { CATEGORIES, type Category, isCategory, type SortOption } from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { useHeaderStore } from '@/components/layout/headerStore'
import { Icon } from '@/components/ui/Icon'
import { PageTitle } from '@/components/ui/PageTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProducts } from '@/features/products/api'
import { CategoryFilter } from '@/features/products/components/CategoryFilter'
import { ProductGrid } from '@/features/products/components/ProductGrid'
import { queryProducts } from '@/features/products/utils'
import { pluralize } from '@/lib/format'

const SORT_OPTIONS: readonly { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Polecane' },
  { value: 'price-asc', label: 'Cena: rosnąco' },
  { value: 'price-desc', label: 'Cena: malejąco' },
  { value: 'rating', label: 'Najlepiej oceniane' },
]

const isSortOption = (value: string | null): value is SortOption =>
  SORT_OPTIONS.some((option) => option.value === value)

export function ShopPage() {
  const [params, setParams] = useSearchParams()
  const headerHidden = useHeaderStore((state) => state.hidden)

  const rawCategory = params.get('kategoria')
  const rawSort = params.get('sort')
  const category = isCategory(rawCategory) ? rawCategory : 'all'
  const sort = isSortOption(rawSort) ? rawSort : 'featured'
  const search = params.get('q') ?? ''

  const { data: allProducts, isPending, error } = useProducts()
  const products = useMemo(
    () => queryProducts(allProducts ?? [], { category, sort, search }),
    [allProducts, category, sort, search],
  )

  const counts = useMemo(() => {
    const result: Partial<Record<Category | 'all', number>> = { all: allProducts?.length ?? 0 }
    for (const item of CATEGORIES) {
      result[item] = allProducts?.filter((product) => product.category === item).length ?? 0
    }
    return allProducts ? result : undefined
  }, [allProducts])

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
      <PageTitle
        className="pt-4 pb-5 sm:pt-10 sm:pb-10"
        asideClassName="max-sm:hidden"
        eyebrow="Sklep / Kolekcja Zima 2026"
        count={isPending ? undefined : products.length}
        aside="Ceramika, światło, tkaniny i zapachy. Wszystko z polskich pracowni."
      >
        Kolekcja
      </PageTitle>
      <p className="sr-only" aria-live="polite">
        {isPending
          ? 'Ładowanie…'
          : `${products.length} ${pluralize(products.length, ['produkt', 'produkty', 'produktów'])}`}
      </p>

      <motion.div
        initial={false}
        animate={{ top: headerHidden ? 0 : 84 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        // Phones: search, a swipeable chip row and the sort line stack in the page flow.
        // From `lg` up they share one sticky bar.
        className="z-30 mb-6 flex flex-col gap-4 lg:sticky lg:mb-8 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:border-y lg:border-line lg:bg-canvas/90 lg:py-3 lg:backdrop-blur-xl"
      >
        <CategoryFilter
          counts={counts}
          value={category}
          onChange={(value) => {
            updateParam('kategoria', value, 'all')
          }}
        />
        <div className="flex gap-2 max-lg:contents">
          <label className="relative flex-1 max-lg:order-first">
            <Icon
              name="search"
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={search}
              placeholder="Szukaj…"
              aria-label="Szukaj produktów"
              onChange={(event) => {
                updateParam('q', event.target.value, '')
              }}
              className="h-12 w-full rounded-full bg-surface pr-4 pl-11 ring-1 ring-line outline-none focus:ring-ink lg:h-10 lg:w-60 lg:pl-10 lg:text-sm"
            />
          </label>
          <label className="relative flex h-10 items-center rounded-full bg-surface pl-4 text-sm ring-1 ring-line focus-within:ring-ink max-lg:h-12 max-lg:justify-end max-lg:rounded-none max-lg:border-y max-lg:border-line max-lg:bg-transparent max-lg:ring-0">
            <span className="text-muted">Sortuj</span>
            <select
              value={sort}
              onChange={(event) => {
                updateParam('sort', event.target.value, 'featured')
              }}
              className="h-full cursor-pointer appearance-none bg-transparent pr-9 pl-2 font-medium outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Icon
              name="chevron"
              className="pointer-events-none absolute right-3 size-4 text-muted"
            />
          </label>
        </div>
      </motion.div>

      {error && (
        <p role="alert" className="rounded-3xl bg-red-50 p-6 text-red-800">
          Nie udało się wczytać produktów. {error.message}
        </p>
      )}
      {isPending && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
            <Skeleton key={index} className="aspect-square" />
          ))}
        </div>
      )}
      <AnimatePresence mode="wait">
        {isPending || error ? null : products.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border border-dashed border-line py-24 text-center"
          >
            <p className="headline text-3xl">Nic tu nie ma</p>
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

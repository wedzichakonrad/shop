import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router'

import { Skeleton } from '@/components/ui/Skeleton'
import { useFavorites } from '@/features/account/api'
import { FavoriteButton } from '@/features/account/components/FavoriteButton'
import { useProducts } from '@/features/products/api'
import { ProductCard } from '@/features/products/components/ProductCard'

export function AccountFavoritesPage() {
  const { productIds, isPending } = useFavorites()
  const { data: products = [] } = useProducts()
  const favorites = productIds.flatMap((id) => products.filter((product) => product.id === id))

  return (
    <section aria-labelledby="favorites-heading">
      <h2 id="favorites-heading" className="mb-5 headline text-4xl">
        Ulubione
      </h2>
      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="aspect-square" />
          <Skeleton className="aspect-square" />
        </div>
      ) : favorites.length > 0 ? (
        <ul className="grid gap-x-4 gap-y-10 sm:grid-cols-2 2xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {favorites.map((product) => (
              <motion.li
                key={product.id}
                layout
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative"
              >
                <ProductCard product={product} showNumber={false} />
                <FavoriteButton
                  productId={product.id}
                  productName={product.name}
                  className="absolute top-3 right-3 size-10"
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="rounded-[1.75rem] border border-dashed border-line px-6 py-16 text-center">
          <p className="headline text-3xl">Nie masz jeszcze ulubionych</p>
          <p className="mt-2 text-muted">
            Kliknij serce na stronie produktu, żeby do niego wrócić później.
          </p>
          <Link
            to="/sklep"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-6 font-medium text-canvas"
          >
            Przeglądaj kolekcję
          </Link>
        </div>
      )}
    </section>
  )
}

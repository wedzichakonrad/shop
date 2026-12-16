import { CATEGORY_LABELS, MAX_QUANTITY } from '@lumora/shared'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { PageLoader } from '@/components/ui/Skeleton'
import { AddToCartButton } from '@/features/cart/components/AddToCartButton'
import { QuantityStepper } from '@/features/cart/components/QuantityStepper'
import { useProduct, useProducts } from '@/features/products/api'
import { ProductGrid } from '@/features/products/components/ProductGrid'
import { ProductVisual } from '@/features/products/components/ProductVisual'
import { Rating } from '@/features/products/components/Rating'
import { isApiError } from '@/lib/api'
import { formatPrice } from '@/lib/format'

import { NotFoundPage } from './NotFoundPage'

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
}

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const } },
}

export function ProductPage() {
  const { slug = '' } = useParams()
  const { data: product, isPending, error } = useProduct(slug)
  const { data: products = [] } = useProducts()
  const [quantity, setQuantity] = useState(1)

  if (isPending) return <PageLoader />
  if (isApiError(error, 404) || !product) return <NotFoundPage />

  const isSoldOut = product.stock === 0
  const related = products
    .filter((candidate) => candidate.category === product.category && candidate.id !== product.id)
    .slice(0, 3)

  return (
    <div className="container-page">
      <nav aria-label="Okruszki" className="mb-8 text-sm text-muted">
        <Link to="/sklep" className="hover:text-ink">
          Sklep
        </Link>
        <span className="mx-2">/</span>
        <Link to={`/sklep?kategoria=${product.category}`} className="hover:text-ink">
          {CATEGORY_LABELS[product.category]}
        </Link>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <ProductVisual product={product} floating className="aspect-square rounded-[2.5rem]" />
        </motion.div>

        <motion.div variants={stagger} initial="hidden" animate="show" className="flex flex-col">
          <motion.p variants={item} className="text-xs tracking-widest text-muted uppercase">
            {CATEGORY_LABELS[product.category]}
          </motion.p>
          <motion.h1
            variants={item}
            className="mt-2 font-display text-5xl tracking-tight sm:text-6xl"
          >
            {product.name}
          </motion.h1>
          <motion.div variants={item} className="mt-3 flex items-center gap-4">
            <span className="text-2xl tabular-nums">{formatPrice(product.price)}</span>
            <Rating value={product.rating} />
          </motion.div>
          <motion.p variants={item} className="mt-6 text-lg text-muted">
            {product.description}
          </motion.p>

          <motion.p variants={item} className="mt-6 flex items-center gap-2 text-sm">
            <span
              className={
                isSoldOut
                  ? 'size-2 rounded-full bg-stone-400'
                  : product.stock < 10
                    ? 'size-2 animate-pulse rounded-full bg-amber-500'
                    : 'size-2 rounded-full bg-emerald-500'
              }
            />
            {isSoldOut
              ? 'Chwilowo wyprzedane'
              : product.stock < 10
                ? `Ostatnie sztuki: ${product.stock}`
                : 'Dostępny od ręki'}
          </motion.p>

          <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-4">
            <QuantityStepper
              label="Ilość"
              value={quantity}
              onChange={setQuantity}
              min={1}
              max={Math.max(1, Math.min(MAX_QUANTITY, product.stock))}
            />
            <AddToCartButton
              productId={product.id}
              productName={product.name}
              quantity={quantity}
              disabled={isSoldOut}
              openCartOnAdd
              size="lg"
              className="flex-1"
            />
          </motion.div>

          <motion.ul variants={item} className="mt-10 divide-y divide-line border-y border-line">
            {product.details.map((detail) => (
              <li key={detail} className="flex items-center gap-3 py-4">
                <Icon name="check" className="size-4 text-accent" />
                {detail}
              </li>
            ))}
          </motion.ul>
        </motion.div>
      </div>

      {related.length > 0 && (
        <section className="mt-32">
          <Reveal>
            <h2 className="mb-10 font-display text-4xl tracking-tight">Może Ci się spodobać</h2>
          </Reveal>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}

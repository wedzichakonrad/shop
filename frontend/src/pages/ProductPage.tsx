import {
  CATEGORY_LABELS,
  findColor,
  formatProductNumber,
  FREE_SHIPPING_THRESHOLD,
  MAX_QUANTITY,
  RETURN_DAYS,
  SHIPPING_TIME,
} from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'

import { AccordionItem } from '@/components/ui/Accordion'
import { Reveal } from '@/components/ui/Reveal'
import { PageLoader } from '@/components/ui/Skeleton'
import { FavoriteButton } from '@/features/account/components/FavoriteButton'
import { AddToCartButton } from '@/features/cart/components/AddToCartButton'
import { QuantityStepper } from '@/features/cart/components/QuantityStepper'
import { useProduct, useProducts } from '@/features/products/api'
import { ProductCard } from '@/features/products/components/ProductCard'
import { ProductVisual, type VisualView } from '@/features/products/components/ProductVisual'
import { isApiError } from '@/lib/api'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'

import { NotFoundPage } from './NotFoundPage'

const VIEWS: readonly { view: VisualView; label: string }[] = [
  { view: 'default', label: 'Widok główny' },
  { view: 'detail', label: 'Zbliżenie' },
  { view: 'night', label: 'Wieczorem' },
]

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const } },
}

export function ProductPage() {
  const { slug = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const { data: product, isPending, error } = useProduct(slug)
  const { data: products = [] } = useProducts()
  const [quantity, setQuantity] = useState(1)
  const [viewIndex, setViewIndex] = useState(0)

  if (isPending) return <PageLoader />
  if (isApiError(error, 404) || !product) return <NotFoundPage />

  const color = findColor(product, params.get('kolor'))
  const isSoldOut = product.stock === 0
  const view = VIEWS[viewIndex]?.view ?? 'default'
  const related = [
    ...products.filter((p) => p.category === product.category && p.id !== product.id),
    ...products.filter((p) => p.category !== product.category),
  ].slice(0, 4)

  return (
    <div className="container-page">
      <nav aria-label="Okruszki" className="mb-6 label-mono text-muted">
        <Link to="/" className="underline underline-offset-4 hover:text-ink">
          Start
        </Link>
        <span className="mx-2">/</span>
        <Link to="/sklep" className="underline underline-offset-4 hover:text-ink">
          Sklep
        </Link>
        <span className="mx-2">/</span>
        <Link
          to={`/sklep?kategoria=${product.category}`}
          className="underline underline-offset-4 hover:text-ink"
        >
          {CATEGORY_LABELS[product.category]}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink" aria-current="page">
          {product.name}
        </span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-8">
        <div className="flex gap-3 max-sm:flex-col-reverse">
          <div className="flex shrink-0 gap-3 sm:flex-col" role="group" aria-label="Zdjęcia">
            {VIEWS.map((entry, index) => (
              <button
                key={entry.view}
                type="button"
                aria-label={entry.label}
                aria-pressed={index === viewIndex}
                onClick={() => {
                  setViewIndex(index)
                }}
                className={cn(
                  'cursor-pointer overflow-hidden rounded-2xl ring-offset-2 ring-offset-canvas transition',
                  index === viewIndex ? 'ring-2 ring-ink' : 'opacity-80 hover:opacity-100',
                )}
              >
                <ProductVisual
                  product={product}
                  palette={color.palette}
                  view={entry.view}
                  decorative
                  className="size-16 sm:size-20"
                />
              </button>
            ))}
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full flex-1 overflow-hidden rounded-[2rem] sm:self-start"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={view}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <ProductVisual
                  product={product}
                  palette={color.palette}
                  view={view}
                  floating={view === 'default'}
                  className="aspect-[4/5]"
                />
              </motion.div>
            </AnimatePresence>
            <span
              className={cn(
                'absolute bottom-4 left-4 label-mono',
                view === 'night' ? 'text-canvas/70' : 'text-ink/60',
              )}
            >
              {String(viewIndex + 1).padStart(2, '0')} / {String(VIEWS.length).padStart(2, '0')}
            </span>
          </motion.div>
        </div>

        <motion.div variants={stagger} initial="hidden" animate="show" className="lg:pl-8">
          <motion.p variants={item} className="label-mono text-muted">
            {formatProductNumber(product.number)} · {CATEGORY_LABELS[product.category]}
          </motion.p>
          <motion.h1
            variants={item}
            className="mt-3 headline text-[clamp(3rem,6vw,5.5rem)] tracking-[-0.06em]"
          >
            {product.name}
          </motion.h1>
          <motion.p variants={item} className="mt-3 font-mono text-2xl">
            {formatPrice(product.price)}
          </motion.p>
          <motion.p variants={item} className="mt-6 max-w-lg text-lg leading-snug text-muted">
            {product.description}
          </motion.p>

          <motion.fieldset variants={item} className="mt-7">
            <legend className="text-sm">
              Kolor: <span className="font-semibold">{color.name}</span>
            </legend>
            <div className="mt-3 flex gap-3">
              {product.colors.map((option) => (
                <label
                  key={option.id}
                  title={option.name}
                  className={cn(
                    'grid size-10 cursor-pointer place-items-center rounded-full ring-offset-2 ring-offset-canvas transition has-focus-visible:outline-2 has-focus-visible:outline-accent',
                    option.id === color.id ? 'ring-2 ring-ink' : 'hover:ring-1 hover:ring-ink/30',
                  )}
                >
                  <input
                    type="radio"
                    name="color"
                    value={option.id}
                    checked={option.id === color.id}
                    onChange={() => {
                      setParams(
                        (previous) => {
                          const next = new URLSearchParams(previous)
                          next.set('kolor', option.id)
                          return next
                        },
                        { replace: true, preventScrollReset: true },
                      )
                    }}
                    className="sr-only"
                    aria-label={option.name}
                  />
                  <span
                    className="size-8 rounded-full"
                    style={{
                      background: `radial-gradient(circle at 35% 30%, ${option.palette[0]}, ${option.palette[1]} 60%, ${option.palette[2]})`,
                    }}
                  />
                </label>
              ))}
            </div>
          </motion.fieldset>

          <motion.div variants={item} className="mt-7 flex gap-3">
            <QuantityStepper
              size="lg"
              label="Ilość"
              value={quantity}
              min={1}
              max={Math.max(1, Math.min(MAX_QUANTITY, product.stock))}
              onChange={setQuantity}
            />
            <AddToCartButton
              productId={product.id}
              colorId={color.id}
              productName={product.name}
              quantity={quantity}
              disabled={isSoldOut}
              openCartOnAdd
              className="flex-1"
            />
            <FavoriteButton productId={product.id} productName={product.name} />
          </motion.div>

          <motion.p
            variants={item}
            className="mt-5 flex flex-wrap gap-x-6 gap-y-2 label-mono text-[10px] text-muted"
          >
            {isSoldOut ? (
              <span className="text-red-700 before:mr-1.5 before:content-['●']">
                Chwilowo wyprzedane
              </span>
            ) : (
              <span className="text-ink before:mr-1.5 before:content-['●']">
                {product.stock <= 5 ? `Ostatnie ${product.stock} szt.` : 'Dostępny'}
              </span>
            )}
            <span>Wysyłka: {SHIPPING_TIME}</span>
            <span>Zwrot: {RETURN_DAYS} dni</span>
          </motion.p>

          <motion.div variants={item} className="mt-6 border-t border-line">
            <AccordionItem title="Wymiary i materiał" defaultOpen>
              <dl className="grid grid-cols-[7rem_1fr] gap-y-1.5">
                <dt>Wymiary</dt>
                <dd className="text-ink">{product.specs.dimensions}</dd>
                <dt>Materiał</dt>
                <dd className="text-ink">{product.specs.material}</dd>
                <dt>Pracownia</dt>
                <dd className="text-ink">{product.specs.workshop}</dd>
              </dl>
            </AccordionItem>
            <AccordionItem title="Pielęgnacja">
              <p>{product.care}</p>
            </AccordionItem>
            <AccordionItem title="Dostawa i zwroty">
              <p>
                Wysyłamy w {SHIPPING_TIME}. Dostawa jest darmowa od{' '}
                {formatPrice(FREE_SHIPPING_THRESHOLD)}. Masz {RETURN_DAYS} dni na zwrot bez
                podawania przyczyny.
              </p>
            </AccordionItem>
          </motion.div>
        </motion.div>
      </div>

      {related.length > 0 && (
        <section className="mt-28">
          <Reveal className="flex items-end justify-between border-b border-line pb-6">
            <h2 className="headline text-5xl tracking-[-0.06em]">Może Ci się spodobać</h2>
          </Reveal>
          <div className="mt-8 grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((entry, index) => (
              <Reveal key={entry.id} delay={index * 0.06}>
                <ProductCard product={entry} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

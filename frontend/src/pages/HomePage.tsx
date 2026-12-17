import {
  CATEGORIES,
  type Category,
  CATEGORY_LABELS,
  formatProductNumber,
  type Palette,
  type Product,
  type ProductShape,
} from '@lumora/shared'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import { ArrowCircle } from '@/components/ui/ArrowCircle'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { Skeleton } from '@/components/ui/Skeleton'
import { AddToCartButton } from '@/features/cart/components/AddToCartButton'
import { useProducts } from '@/features/products/api'
import { ProductCard } from '@/features/products/components/ProductCard'
import { ProductVisual, Shape } from '@/features/products/components/ProductVisual'
import { formatPrice } from '@/lib/format'

const BESTSELLER_SLUG = 'lampa-halo'

const CATEGORY_TILES: Record<Category, { tile: string; shape: ProductShape; palette: Palette }> = {
  ceramika: { tile: 'bg-clay', shape: 'arch', palette: ['#f4c2ab', '#dc8a68', '#9a4a30'] },
  oswietlenie: { tile: 'bg-honey', shape: 'sphere', palette: ['#fff4d6', '#f5c76a', '#c48a2a'] },
  tekstylia: { tile: 'bg-mist', shape: 'stack', palette: ['#c9d8ea', '#8aa6c6', '#58759b'] },
  zapachy: { tile: 'bg-sage', shape: 'pill', palette: ['#b7dcc3', '#6aa784', '#2f6b4a'] },
}

const HOW_WE_WORK = [
  {
    title: 'Od polskich rzemieślników',
    text: 'Każdy przedmiot powstaje w niewielkiej pracowni, nie na linii produkcyjnej.',
  },
  {
    title: 'Ceramika, światło, tkaniny',
    text: 'Mała, przemyślana kolekcja zamiast nieskończonego katalogu.',
  },
  {
    title: 'Projektowane w Polsce',
    text: 'Od szkicu po pakowanie, w naszej pracowni na Spokojnej 7.',
  },
] as const

const headline = {
  hidden: { opacity: 0, y: '0.4em' },
  show: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.1 + index * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
  }),
}

function BestsellerCard({ product }: { product: Product | undefined }) {
  if (!product) return <Skeleton className="min-h-[28rem] rounded-[2rem]" />

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="group relative min-h-[28rem] overflow-hidden rounded-[2rem]"
    >
      <Link to={`/produkt/${product.slug}`} aria-label={product.name} className="absolute inset-0">
        <ProductVisual product={product} floating decorative className="size-full" />
      </Link>
      <span className="absolute top-4 left-4 rounded-full bg-surface px-3 py-1.5 label-mono text-[10px]">
        Bestseller
      </span>
      <div className="absolute inset-x-3 bottom-3 flex items-center gap-4 rounded-2xl bg-surface/95 py-3 pr-3 pl-4 backdrop-blur sm:inset-x-4 sm:bottom-4">
        <div className="min-w-0 flex-1">
          <p className="label-mono text-[10px] text-muted">
            {formatProductNumber(product.number)} · {CATEGORY_LABELS[product.category]}
          </p>
          <p className="mt-0.5 truncate text-lg font-semibold tracking-tight">{product.name}</p>
        </div>
        <span className="font-mono text-sm">{formatPrice(product.price)}</span>
        <AddToCartButton
          compact
          productId={product.id}
          colorId={product.colors[0].id}
          productName={product.name}
          disabled={product.stock === 0}
        />
      </div>
    </motion.div>
  )
}

export function HomePage() {
  const { data: products } = useProducts()
  const bestseller = products?.find((product) => product.slug === BESTSELLER_SLUG) ?? products?.[0]
  // New arrivals first, then the rest of the catalog to fill the row.
  const newest = products
    ? [...products.filter((p) => p.isNew), ...products.filter((p) => !p.isNew)].slice(0, 4)
    : []

  return (
    <div className="container-page">
      <section className="grid gap-4 pt-6 lg:grid-cols-2 lg:gap-6">
        <div className="flex flex-col justify-between gap-12 py-2">
          <div className="flex justify-between gap-4 label-mono text-muted">
            <span>N°01 — Kolekcja Zima 2026</span>
            <span className="max-sm:hidden">Ceramika / Światło / Tkaniny</span>
          </div>
          <h1 className="headline text-[clamp(3.5rem,8.2vw,8.5rem)] tracking-[-0.065em]">
            {['Spokój, który', 'można'].map((line, index) => (
              <motion.span
                key={line}
                custom={index}
                variants={headline}
                initial="hidden"
                animate="show"
                className="block"
              >
                {line}
              </motion.span>
            ))}
            <motion.span
              custom={2}
              variants={headline}
              initial="hidden"
              animate="show"
              className="block pr-4 font-medium text-accent italic"
            >
              dotknąć.
            </motion.span>
          </h1>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-sm text-lg leading-snug text-muted">
              Ceramika, światło i tkaniny od polskich rzemieślników. Przedmioty, które sprawiają, że
              dom zwalnia.
            </p>
            <Link
              to="/sklep"
              className="group inline-flex h-14 items-center gap-3 rounded-full bg-ink pr-3 pl-6 font-medium text-canvas"
            >
              Odkryj kolekcję
              <ArrowCircle />
            </Link>
          </div>
        </div>
        <BestsellerCard product={bestseller} />
      </section>

      <section
        aria-label="Kategorie"
        className="mt-4 grid grid-cols-2 gap-4 lg:mt-6 lg:grid-cols-4"
      >
        {CATEGORIES.map((category, index) => {
          const tile = CATEGORY_TILES[category]
          return (
            <Reveal key={category} delay={index * 0.06}>
              <Link
                to={`/sklep?kategoria=${category}`}
                className={`group relative flex h-40 flex-col justify-between overflow-hidden rounded-3xl p-5 sm:h-48 ${tile.tile}`}
              >
                <span className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  {CATEGORY_LABELS[category]}
                </span>
                <span className="label-mono text-[10px]">Przeglądaj →</span>
                <span
                  aria-hidden="true"
                  className="@container absolute -right-2 bottom-0 flex w-36 translate-y-[12%] justify-center transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 sm:w-44"
                >
                  <Shape shape={tile.shape} palette={tile.palette} pendant={false} glow={false} />
                </span>
              </Link>
            </Reveal>
          )
        })}
      </section>

      <section className="mt-28">
        <Reveal className="flex items-end justify-between gap-4 border-b border-line pb-6">
          <h2 className="headline text-6xl tracking-[-0.06em] sm:text-7xl">Nowości</h2>
          <Link to="/sklep" className="group flex items-center gap-1.5 font-medium">
            Cały sklep
            <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
        <div className="mt-8 grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {products
            ? newest.map((product, index) => (
                <Reveal key={product.id} delay={index * 0.08}>
                  <ProductCard product={product} showNumber={false} />
                </Reveal>
              ))
            : [0, 1, 2, 3].map((index) => <Skeleton key={index} className="aspect-square" />)}
        </div>
      </section>

      <Reveal className="mt-28 grid gap-10 rounded-[2rem] bg-ink p-8 text-canvas sm:p-12 lg:grid-cols-2">
        <div>
          <p className="label-mono text-[#f0a582]">Jak pracujemy</p>
          <h2 className="mt-6 headline text-4xl leading-[1.02] sm:text-5xl">
            Przedmioty tworzone powoli, przez ludzi, którym zależy.
          </h2>
        </div>
        <ol className="border-t border-canvas/10">
          {HOW_WE_WORK.map((item, index) => (
            <li
              key={item.title}
              className="grid grid-cols-[3rem_1fr] border-b border-canvas/10 py-5"
            >
              <span className="label-mono text-[#f0a582]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-1 text-sm text-canvas/65">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal className="mt-24 flex flex-wrap items-center justify-between gap-8">
        <h2 className="max-w-3xl headline text-4xl leading-[1.02] sm:text-6xl">
          Pytanie o produkt? Piszemy jak ludzie, <span className="text-accent">nie jak boty.</span>
        </h2>
        <Link
          to="/kontakt"
          className="group inline-flex h-12 items-center gap-2 rounded-full px-6 font-medium ring-1 ring-ink transition-colors hover:bg-ink hover:text-canvas"
        >
          Napisz do nas
          <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </Reveal>
    </div>
  )
}

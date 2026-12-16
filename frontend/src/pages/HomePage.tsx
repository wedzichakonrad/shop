import { CATEGORIES, CATEGORY_LABELS, type Product } from '@lumora/shared'
import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { Marquee } from '@/components/ui/Marquee'
import { Reveal } from '@/components/ui/Reveal'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProducts } from '@/features/products/api'
import { ProductGrid } from '@/features/products/components/ProductGrid'
import { ProductVisual } from '@/features/products/components/ProductVisual'

const HEADLINE = ['Spokój,', 'który', 'można', 'dotknąć.']

const values = [
  { title: 'Rzemiosło', text: 'Współpracujemy z 14 pracowniami z całej Polski.' },
  { title: 'Bez pośpiechu', text: 'Krótkie serie zamiast masowej produkcji.' },
  { title: 'Na lata', text: '2 lata gwarancji i darmowe naprawy.' },
]

function Hero({ products }: { products: readonly Product[] | undefined }) {
  const heroProducts = products
    ? [products[1], products[0], products[4]].filter((product) => !!product)
    : []
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 160])
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section
      ref={ref}
      className="container-page grid min-h-[88dvh] items-center gap-12 lg:grid-cols-2"
    >
      <motion.div style={{ y: textY, opacity }}>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-1.5 text-sm text-accent"
        >
          <span className="size-1.5 animate-pulse rounded-full bg-accent" />
          Kolekcja Zima 2026
        </motion.p>
        <h1 className="font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl xl:text-8xl">
          {HEADLINE.map((word, index) => (
            <span key={word} className="inline-block overflow-hidden pr-[0.25em] pb-2 align-bottom">
              <motion.span
                className={
                  index === HEADLINE.length - 1 ? 'inline-block text-accent italic' : 'inline-block'
                }
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, delay: 0.1 + index * 0.08, ease: [0.16, 1, 0.3, 1] }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-6 max-w-md text-lg text-muted"
        >
          Ceramika, światło i tkaniny od polskich rzemieślników. Przedmioty, które sprawiają, że dom
          zwalnia.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.8 }}
          className="mt-10 flex flex-wrap gap-3"
        >
          <Link
            to="/sklep"
            className="group inline-flex h-14 items-center gap-2 rounded-full bg-ink px-8 whitespace-nowrap text-canvas transition-colors hover:bg-ink/90"
          >
            Odkryj kolekcję
            <Icon name="arrow" className="transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        style={{ y: visualY }}
        className="relative grid h-[520px] grid-cols-2 grid-rows-2 gap-4"
      >
        {!products && (
          <>
            <Skeleton className="row-span-2 rounded-[2rem]" />
            <Skeleton className="rounded-[2rem]" />
            <Skeleton className="rounded-[2rem]" />
          </>
        )}
        {heroProducts.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.85, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.15, duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className={index === 0 ? 'row-span-2' : ''}
          >
            <Link to={`/produkt/${product.slug}`} className="block h-full">
              <ProductVisual product={product} floating className="h-full rounded-[2rem]" />
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

function Categories({ products }: { products: readonly Product[] | undefined }) {
  return (
    <section className="container-page mt-32">
      <Reveal>
        <h2 className="font-display text-4xl tracking-tight sm:text-5xl">Wybierz nastrój</h2>
      </Reveal>
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CATEGORIES.map((category, index) => {
          const product = products?.find((item) => item.category === category)
          if (!product) return <Skeleton key={category} className="aspect-square" />
          return (
            <Reveal key={category} delay={index * 0.08}>
              <Link
                to={`/sklep?kategoria=${category}`}
                className="group relative block overflow-hidden rounded-3xl"
              >
                <motion.div initial="rest" whileHover="hover" animate="rest">
                  <ProductVisual product={product} className="aspect-square" />
                </motion.div>
                <span className="absolute bottom-4 left-4 rounded-full bg-surface/90 px-4 py-2 text-sm font-medium backdrop-blur transition-transform group-hover:-translate-y-1">
                  {CATEGORY_LABELS[category]}
                </span>
              </Link>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export function HomePage() {
  const { data: products } = useProducts()
  const featured = products?.slice(0, 6)

  return (
    <>
      <Hero products={products} />
      <Marquee
        items={[
          'Ręcznie robione',
          'Darmowa dostawa od 300 zł',
          '30 dni na zwrot',
          'Polscy rzemieślnicy',
        ]}
      />
      <Categories products={products} />

      <section className="container-page mt-32">
        <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl tracking-tight sm:text-5xl">Wybrane dla Ciebie</h2>
          <Link to="/sklep" className="group inline-flex items-center gap-2 text-sm">
            Zobacz wszystko
            <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
        {featured ? (
          <ProductGrid products={featured} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="aspect-[4/5]" />
            ))}
          </div>
        )}
      </section>

      <section className="container-page mt-32 grid gap-6 md:grid-cols-3">
        {values.map((value, index) => (
          <Reveal
            key={value.title}
            delay={index * 0.1}
            className="rounded-3xl bg-surface p-8 ring-1 ring-line"
          >
            <p className="font-display text-5xl text-accent">0{index + 1}</p>
            <h3 className="mt-6 font-display text-2xl">{value.title}</h3>
            <p className="mt-2 text-muted">{value.text}</p>
          </Reveal>
        ))}
      </section>
    </>
  )
}

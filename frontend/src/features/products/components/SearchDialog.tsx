import { CATEGORY_LABELS, formatProductNumber } from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'

import { useProducts } from '../api'
import { queryProducts } from '../utils'
import { ProductVisual } from './ProductVisual'

interface SearchDialogProps {
  open: boolean
  onClose: () => void
}

/** Quick product search (⌘K). Arrow keys move through results, Enter opens one. */
export function SearchDialog({ open, onClose }: SearchDialogProps) {
  return <AnimatePresence>{open && <SearchPanel onClose={onClose} />}</AnimatePresence>
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const [search, setSearch] = useState('')
  const [active, setActive] = useState(0)
  const { data: products = [] } = useProducts()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()

  const results = useMemo(
    () => queryProducts(products, { category: 'all', search, sort: 'featured' }).slice(0, 6),
    [products, search],
  )
  const activeIndex = Math.min(active, Math.max(0, results.length - 1))

  useEffect(() => {
    inputRef.current?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [])

  const open = (slug: string) => {
    onClose()
    void navigate(`/produkt/${slug}`)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') onClose()
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((activeIndex + step + results.length) % Math.max(results.length, 1))
    }
    const selected = results[activeIndex]
    if (event.key === 'Enter' && selected) open(selected.slug)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Szukaj"
        onKeyDown={onKeyDown}
        initial={{ opacity: 0, y: -16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -16, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-surface shadow-2xl ring-1 ring-line"
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Icon name="search" className="size-5 text-muted" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[activeIndex] ? `${listId}-${activeIndex}` : undefined}
            aria-label="Szukaj produktu"
            placeholder="Szukaj produktu…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setActive(0)
            }}
            className="h-16 flex-1 bg-transparent text-lg outline-none placeholder:text-muted/60"
          />
          <kbd className="rounded-md px-2 py-1 label-mono text-muted ring-1 ring-line">Esc</kbd>
        </div>

        <ul
          id={listId}
          role="listbox"
          aria-label="Wyniki"
          className="max-h-[60vh] overflow-y-auto p-2"
        >
          {results.length === 0 ? (
            <li className="px-4 py-10 text-center text-muted">Nic nie znaleźliśmy.</li>
          ) : (
            results.map((product, index) => (
              <li
                key={product.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => {
                  setActive(index)
                }}
              >
                {/* Keyboard users stay in the input (combobox pattern); the link serves pointers. */}
                <Link
                  to={`/produkt/${product.slug}`}
                  tabIndex={-1}
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-4 rounded-2xl p-2 pr-4 transition-colors',
                    index === activeIndex && 'bg-ink/5',
                  )}
                >
                  <ProductVisual product={product} decorative className="size-14 rounded-xl" />
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="label-mono text-muted">
                      {formatProductNumber(product.number)} · {CATEGORY_LABELS[product.category]}
                    </p>
                  </div>
                  <span className="font-mono text-sm">{formatPrice(product.price)}</span>
                </Link>
              </li>
            ))
          )}
        </ul>
      </motion.div>
    </div>
  )
}

import { motion } from 'motion/react'
import { useLocation, useNavigate } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { useMe } from '@/features/auth/api'
import { cn } from '@/lib/cn'

import { useFavorites, useToggleFavorite } from '../api'

interface FavoriteButtonProps {
  productId: string
  productName: string
  className?: string
}

/** Heart toggle. Guests are sent to log in first and come back to the same page. */
export function FavoriteButton({ productId, productName, className }: FavoriteButtonProps) {
  const { data: user } = useMe()
  const { productIds } = useFavorites()
  const toggle = useToggleFavorite()
  const navigate = useNavigate()
  const location = useLocation()
  const isFavorite = productIds.includes(productId)

  const onClick = () => {
    if (!user) {
      const next = `${location.pathname}${location.search}`
      void navigate(`/logowanie?next=${encodeURIComponent(next)}`)
      return
    }
    toggle.mutate({ productId, favorite: !isFavorite })
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={onClick}
      aria-pressed={isFavorite}
      aria-label={
        isFavorite ? `Usuń ${productName} z ulubionych` : `Dodaj ${productName} do ulubionych`
      }
      className={cn(
        'grid size-14 shrink-0 cursor-pointer place-items-center rounded-full ring-1 ring-line transition-colors hover:ring-ink/40',
        isFavorite ? 'bg-accent-soft text-accent' : 'bg-surface',
        className,
      )}
    >
      <motion.span
        key={String(isFavorite)}
        initial={{ scale: isFavorite ? 0.4 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 14 }}
      >
        <Icon name="heart" filled={isFavorite} className="size-5" />
      </motion.span>
    </motion.button>
  )
}

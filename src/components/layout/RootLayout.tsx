import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useState } from 'react'
import { ScrollRestoration, useLocation, useOutlet } from 'react-router'

import { CartDrawer } from '@/features/cart/components/CartDrawer'

import { Footer } from './Footer'
import { Header } from './Header'
import { ScrollProgress } from './ScrollProgress'

/** Keeps the rendered route stable while its exit animation plays. */
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return frozen
}

export function RootLayout() {
  const location = useLocation()

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-canvas"
      >
        Przejdź do treści
      </a>
      <ScrollProgress />
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          key={location.pathname}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="pt-24"
        >
          <FrozenOutlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
      <CartDrawer />
      <ScrollRestoration />
    </MotionConfig>
  )
}

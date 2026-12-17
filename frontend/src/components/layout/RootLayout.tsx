import { motion } from 'motion/react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'

import { CartDrawer } from '@/features/cart/components/CartDrawer'

import { Footer } from './Footer'
import { Header } from './Header'
import { ScrollProgress } from './ScrollProgress'

export function RootLayout() {
  const { pathname } = useLocation()

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-canvas"
      >
        Przejdź do treści
      </a>
      <ScrollProgress />
      <Header />
      {/*
        Enter-only page transition: keying on the path remounts the page with a fade-in.
        There is deliberately no exit animation, because an exiting page would keep rendering
        against the *new* location (stale params, duplicate redirects).
      */}
      <motion.main
        id="main"
        key={pathname}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pt-[7.5rem]"
      >
        <Outlet />
      </motion.main>
      <Footer />
      <CartDrawer />
      <ScrollRestoration
        // Every fresh page load gets the key "default", so without this a reload or a typed URL
        // would restore the scroll position of whatever page was loaded first in the tab.
        getKey={(location) => (location.key === 'default' ? location.pathname : location.key)}
      />
    </>
  )
}

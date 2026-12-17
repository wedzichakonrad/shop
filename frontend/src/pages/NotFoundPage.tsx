import { motion } from 'motion/react'
import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[60dvh] flex-col items-center justify-center text-center">
      <motion.p
        initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 14 }}
        className="headline text-[12rem] leading-none font-medium tracking-[-0.08em] text-accent italic"
      >
        404
      </motion.p>
      <h1 className="mt-4 headline text-4xl">Tej strony nie znaleźliśmy</h1>
      <p className="mt-2 text-muted">Może została przeniesiona albo nigdy nie istniała.</p>
      <Link to="/" className="mt-8 rounded-full bg-ink px-6 py-3 text-canvas">
        Wróć na start
      </Link>
    </div>
  )
}

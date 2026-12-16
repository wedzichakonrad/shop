import { type HTMLMotionProps, motion } from 'motion/react'

interface RevealProps extends HTMLMotionProps<'div'> {
  delay?: number
}

/** Fades and lifts its children into view the first time they enter the viewport. */
export function Reveal({ delay = 0, ...props }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      {...props}
    />
  )
}

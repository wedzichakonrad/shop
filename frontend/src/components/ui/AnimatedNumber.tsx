import { animate, motion, useInView, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useRef } from 'react'

interface AnimatedNumberProps {
  value: number
  format?: (value: number) => string
}

const defaultFormat = (value: number) => Math.round(value).toLocaleString('pl-PL')

/** Counts up to `value` once it scrolls into view. */
export function AnimatedNumber({ value, format = defaultFormat }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true })
  const motionValue = useMotionValue(0)
  const text = useTransform(motionValue, format)

  useEffect(() => {
    if (!isInView) return
    const controls = animate(motionValue, value, { duration: 1.2, ease: [0.16, 1, 0.3, 1] })
    return () => {
      controls.stop()
    }
  }, [isInView, motionValue, value])

  return (
    <>
      <motion.span ref={ref} aria-hidden="true">
        {text}
      </motion.span>
      <span className="sr-only">{format(value)}</span>
    </>
  )
}

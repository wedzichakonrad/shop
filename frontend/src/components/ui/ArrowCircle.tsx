import { Icon } from './Icon'

/** The small accent circle with an arrow used inside primary CTAs in the design. */
export function ArrowCircle() {
  return (
    <span className="grid size-8 place-items-center rounded-full bg-accent text-white transition-transform duration-300 group-hover:translate-x-0.5">
      <Icon name="arrow" className="size-4" />
    </span>
  )
}

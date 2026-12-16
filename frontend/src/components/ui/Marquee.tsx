interface MarqueeProps {
  items: readonly string[]
}

export function Marquee({ items }: MarqueeProps) {
  const loop = [...items, ...items]

  return (
    <div className="relative flex overflow-hidden border-y border-line bg-surface py-5 select-none">
      <div className="flex w-max animate-marquee gap-12 pr-12 motion-reduce:animate-none">
        {loop.map((item, index) => (
          <span
            key={`${item}-${index}`}
            aria-hidden={index >= items.length}
            className="flex items-center gap-12 font-display text-2xl whitespace-nowrap italic sm:text-3xl"
          >
            {item}
            <span className="text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

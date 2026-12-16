const priceFormatter = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  minimumFractionDigits: 2,
})

/** Formats a price stored in grosze (1/100 PLN) to a human readable string. */
export function formatPrice(grosze: number): string {
  return priceFormatter.format(grosze / 100)
}

/** Picks the correct Polish plural form for a count, e.g. 1 produkt, 2 produkty, 5 produktów. */
export function pluralize(count: number, forms: readonly [one: string, few: string, many: string]) {
  const [one, few, many] = forms
  if (count === 1) return one
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) return few
  return many
}

const dateFormatter = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium' })
const dateTimeFormatter = new Intl.DateTimeFormat('pl-PL', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export const formatDate = (iso: string) => dateFormatter.format(new Date(iso))
export const formatDateTime = (iso: string) => dateTimeFormatter.format(new Date(iso))

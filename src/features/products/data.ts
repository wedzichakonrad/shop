import type { Category, Product } from './types'

export const CATEGORY_LABELS: Record<Category, string> = {
  ceramika: 'Ceramika',
  oswietlenie: 'Oświetlenie',
  tekstylia: 'Tekstylia',
  zapachy: 'Zapachy',
}

export const PRODUCTS: readonly Product[] = [
  {
    id: 'p-01',
    slug: 'wazon-dune',
    name: 'Wazon Dune',
    tagline: 'Ręcznie toczona glina, matowe szkliwo',
    description:
      'Organiczna forma inspirowana wydmami Bałtyku. Każdy egzemplarz toczony jest ręcznie w pracowni pod Kazimierzem, więc nie ma dwóch identycznych.',
    category: 'ceramika',
    price: 24900,
    rating: 4.9,
    isNew: true,
    palette: ['#f4d9c6', '#e08e6d', '#7a3b2e'],
    shape: 'arch',
    details: ['Wysokość 28 cm', 'Glina kamionkowa', 'Wodoodporne wnętrze'],
  },
  {
    id: 'p-02',
    slug: 'lampa-halo',
    name: 'Lampa Halo',
    tagline: 'Miękkie, rozproszone światło',
    description:
      'Kula z dmuchanego szkła opalowego na mosiężnej podstawie. Ciepła barwa 2700K i ściemniacz dotykowy tworzą klimat wieczoru o każdej porze.',
    category: 'oswietlenie',
    price: 58900,
    rating: 4.8,
    palette: ['#fff4d6', '#ffc96b', '#b8731c'],
    shape: 'sphere',
    details: ['Średnica 30 cm', 'Szkło opalowe', 'Ściemniacz dotykowy'],
  },
  {
    id: 'p-03',
    slug: 'koc-fjord',
    name: 'Koc Fjord',
    tagline: 'Merynos i kaszmir, tkany w Podhalu',
    description:
      'Gruby, a zarazem lekki splot, który otula jak chmura. Naturalnie barwiony, bez syntetycznych dodatków.',
    category: 'tekstylia',
    price: 42900,
    rating: 4.7,
    palette: ['#dbe7f0', '#8fb3cc', '#2f4f6b'],
    shape: 'stack',
    details: ['130 × 180 cm', '80% merynos, 20% kaszmir', 'Pranie ręczne'],
  },
  {
    id: 'p-04',
    slug: 'swieca-ember',
    name: 'Świeca Ember',
    tagline: 'Wosk sojowy, nuty cedru i dymu',
    description:
      'Drewniany knot trzaska jak ognisko. Ponad 60 godzin palenia w ceramicznym naczyniu, które później posłuży jako miseczka.',
    category: 'zapachy',
    price: 12900,
    rating: 4.9,
    isNew: true,
    palette: ['#f3e1d3', '#c98a63', '#3b2a22'],
    shape: 'pill',
    details: ['Czas palenia 60 h', 'Wosk sojowy', 'Drewniany knot'],
  },
  {
    id: 'p-05',
    slug: 'misa-orbit',
    name: 'Misa Orbit',
    tagline: 'Szkliwo reaktywne, każda inna',
    description:
      'Szeroka misa o płynnych krawędziach, idealna na owoce lub jako centralny akcent stołu. Szkliwo reaktywne tworzy unikatowe wzory.',
    category: 'ceramika',
    price: 18900,
    rating: 4.6,
    palette: ['#d9efe6', '#7fc4a8', '#1f5a47'],
    shape: 'ring',
    details: ['Średnica 32 cm', 'Kamionka', 'Można myć w zmywarce'],
  },
  {
    id: 'p-06',
    slug: 'kinkiet-luna',
    name: 'Kinkiet Luna',
    tagline: 'Półksiężyc światła na ścianie',
    description:
      'Minimalistyczny kinkiet z anodyzowanego aluminium, rzucający delikatną poświatę w górę i w dół.',
    category: 'oswietlenie',
    price: 37900,
    rating: 4.5,
    palette: ['#e8e4f7', '#a99be0', '#3d2f7a'],
    shape: 'arch',
    details: ['Szerokość 24 cm', 'Aluminium anodyzowane', 'LED 8W'],
  },
  {
    id: 'p-07',
    slug: 'poduszka-moss',
    name: 'Poduszka Moss',
    tagline: 'Len stonowany w odcieniu mchu',
    description:
      'Prany kamieniem len, który z każdym praniem staje się bardziej miękki. Wypełnienie z puchu z recyklingu.',
    category: 'tekstylia',
    price: 15900,
    rating: 4.8,
    palette: ['#e4ecd6', '#a3b97c', '#3f5229'],
    shape: 'pill',
    details: ['50 × 50 cm', '100% len', 'Wypełnienie z recyklingu'],
  },
  {
    id: 'p-08',
    slug: 'dyfuzor-mist',
    name: 'Dyfuzor Mist',
    tagline: 'Figa, bergamotka i biała herbata',
    description:
      'Rattanowe patyczki powoli uwalniają zapach przez około trzy miesiące. Butelka ze szkła z recyklingu.',
    category: 'zapachy',
    price: 13900,
    rating: 4.6,
    palette: ['#fbe3ea', '#e893ad', '#7a2846'],
    shape: 'sphere',
    details: ['200 ml', 'Trwałość ok. 3 miesięcy', 'Szkło z recyklingu'],
  },
  {
    id: 'p-09',
    slug: 'kubek-tide',
    name: 'Kubek Tide',
    tagline: 'Ulubiony poranny rytuał',
    description:
      'Gruba ścianka trzyma ciepło, a uchwyt pasuje do każdej dłoni. Komplet dwóch kubków w odcieniach przypływu.',
    category: 'ceramika',
    price: 9900,
    rating: 4.7,
    palette: ['#d6ecf3', '#6cb6cf', '#174a5c'],
    shape: 'stack',
    details: ['Komplet 2 szt.', 'Pojemność 350 ml', 'Zmywarka i mikrofala'],
  },
]

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug)
}

import { Link } from 'react-router'

import { Logo } from './Logo'

const shopLinks = [
  { to: '/sklep', label: 'Wszystkie produkty' },
  { to: '/koszyk', label: 'Koszyk' },
  { to: '/konto', label: 'Moje konto' },
  { to: '/kontakt', label: 'Kontakt' },
] as const

export function Footer() {
  return (
    <footer className="mt-32 overflow-hidden bg-ink text-canvas">
      <div className="container-page grid gap-12 pt-14 md:grid-cols-[1fr_auto_auto] md:gap-24">
        <p className="max-w-sm text-lg leading-snug text-canvas/75">
          Przedmioty tworzone powoli, przez ludzi, którym zależy. Projektowane w Polsce.
        </p>
        <div>
          <h2 className="label-mono text-canvas/45">Sklep</h2>
          <ul className="mt-4 space-y-2.5">
            {shopLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="transition-colors hover:text-[#f0a582]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="label-mono text-canvas/45">Pracownia</h2>
          <ul className="mt-4 space-y-2.5">
            <li>ul. Spokojna 7, Warszawa</li>
            <li>Pon–Pt, 9:00–17:00</li>
            <li>
              <a href="mailto:hej@lumora.test" className="hover:text-[#f0a582]">
                hej@lumora.test
              </a>
            </li>
            <li>
              <a href="tel:+48221002030" className="hover:text-[#f0a582]">
                +48 22 100 20 30
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-page" aria-hidden="true">
        <Logo className="mt-16 block text-[clamp(6rem,23vw,22rem)] leading-[0.8] select-none" />
      </div>

      <div className="container-page mt-10 flex flex-wrap justify-between gap-4 border-t border-canvas/10 py-6 label-mono text-canvas/45">
        <p>© {new Date().getFullYear()} Lumora. Sklep demonstracyjny.</p>
        <p>Ceramika · Światło · Tkaniny</p>
      </div>
    </footer>
  )
}

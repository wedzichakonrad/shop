import { Link } from 'react-router'

import { Logo } from './Logo'

const shopLinks = [
  { to: '/sklep', label: 'Produkty' },
  { to: '/koszyk', label: 'Koszyk' },
  { to: '/konto', label: 'Moje konto' },
  { to: '/kontakt', label: 'Kontakt' },
] as const

export function Footer() {
  return (
    <footer className="mt-24 overflow-hidden bg-ink text-canvas md:mt-32">
      <div className="container-page grid grid-cols-[1fr_1.4fr] gap-x-6 gap-y-10 pt-12 md:grid-cols-[1fr_auto_auto] md:gap-24 md:pt-14">
        <p className="col-span-2 max-w-sm text-lg leading-snug text-canvas/75 md:col-span-1">
          Przedmioty tworzone powoli, przez ludzi, którym zależy. Projektowane w Polsce.
        </p>
        <div>
          <h2 className="label-mono text-canvas/45">Sklep</h2>
          <ul className="mt-4 space-y-3 max-md:text-[1.0625rem] md:space-y-2.5">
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
          <ul className="mt-4 space-y-3 max-md:text-[1.0625rem] md:space-y-2.5">
            <li>ul. Spokojna 7, Warszawa</li>
            <li>Pon–Pt, 9:00–17:00</li>
            <li>
              <a href="mailto:hej@lumora.test" className="hover:text-[#f0a582]">
                hej@lumora.test
              </a>
            </li>
            <li className="max-md:hidden">
              <a href="tel:+48221002030" className="hover:text-[#f0a582]">
                +48 22 100 20 30
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-page" aria-hidden="true">
        <Logo className="mt-12 block text-[clamp(5.5rem,23vw,22rem)] leading-[0.8] select-none md:mt-16" />
      </div>

      <div className="container-page mt-10 flex flex-wrap justify-between gap-4 border-t border-canvas/10 py-6 label-mono text-canvas/45">
        <p>© {new Date().getFullYear()} Lumora. Sklep demonstracyjny.</p>
        <p className="max-sm:hidden">Ceramika · Światło · Tkaniny</p>
      </div>
    </footer>
  )
}

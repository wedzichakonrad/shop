import { Link } from 'react-router'

export function Footer() {
  return (
    <footer className="mt-32 bg-ink text-canvas">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-display text-5xl tracking-tight sm:text-7xl">
            lumora<span className="text-accent">.</span>
          </p>
          <p className="mt-4 max-w-sm text-canvas/60">
            Przedmioty tworzone powoli, przez ludzi, którym zależy. Projektowane w Polsce.
          </p>
        </div>
        <div>
          <h2 className="text-xs tracking-widest text-canvas/50 uppercase">Sklep</h2>
          <ul className="mt-4 space-y-2">
            <li>
              <Link to="/sklep" className="hover:text-accent">
                Wszystkie produkty
              </Link>
            </li>
            <li>
              <Link to="/koszyk" className="hover:text-accent">
                Koszyk
              </Link>
            </li>
            <li>
              <Link to="/konto" className="hover:text-accent">
                Moje konto
              </Link>
            </li>
            <li>
              <Link to="/kontakt" className="hover:text-accent">
                Kontakt
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-xs tracking-widest text-canvas/50 uppercase">Kontakt</h2>
          <ul className="mt-4 space-y-2 text-canvas/80">
            <li>Warszawa, ul. Spokojna 7</li>
            <li>Pon–Pt, 9:00–17:00</li>
          </ul>
        </div>
      </div>
      <div className="container-page border-t border-canvas/10 py-6 text-sm text-canvas/40">
        © {new Date().getFullYear()} Lumora. Sklep demonstracyjny.
      </div>
    </footer>
  )
}

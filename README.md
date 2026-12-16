# Lumora

Sklep demonstracyjny z ceramiką, oświetleniem i tkaninami od polskich rzemieślników.

## Stack

- **React 19** + **TypeScript 6** (strict, `noUncheckedIndexedAccess`)
- **Vite 8**, **Tailwind CSS 4**
- **Motion** (dawniej Framer Motion): przejścia między stronami, layout animations, parallax, scroll progress
- **React Router 8**: filtry sklepu trzymane w URL
- **Zustand**: koszyk zapisywany w `localStorage`
- **Vitest** + **Testing Library**: testy jednostkowe i integracyjne
- **ESLint** (typescript-eslint strict + type-checked, react-hooks, jsx-a11y, sortowanie importów) + **Prettier**

## Skrypty

| Komenda                 | Opis                                           |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | serwer deweloperski                            |
| `npm run build`         | typecheck + build produkcyjny                  |
| `npm run lint`          | ESLint (zero ostrzeżeń)                        |
| `npm run format`        | Prettier                                       |
| `npm test`              | Vitest w trybie watch                          |
| `npm run test:coverage` | testy z pokryciem                              |
| `npm run check`         | typecheck + lint + format + testy (np. pod CI) |

## Struktura

```
src/
  app/            routing
  components/     layout (Header, Footer, RootLayout) i prymitywy UI
  features/
    products/     dane, typy, filtrowanie/sortowanie, komponenty produktu
    cart/         store Zustand, podsumowanie koszyka, szuflada koszyka
  pages/          widoki: start, sklep, produkt, koszyk, 404
  lib/            formatowanie cen, polska odmiana liczebników
  test/           setup Vitest i helpery
```

Ceny są trzymane w groszach, żeby uniknąć błędów zaokrągleń. Grafiki produktów są generowane
z CSS (gradienty i kształty), więc projekt nie zależy od zewnętrznych obrazków.

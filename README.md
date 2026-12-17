# Lumora

Sklep demonstracyjny z ceramiką, oświetleniem i tkaninami od polskich rzemieślników.
Monorepo z frontendem, backendem i wspólnym pakietem typów.

```
frontend/   React 19 + Vite: sklep, koszyk, konto klienta, panel sklepu
backend/    Hono + SQLite (node:sqlite): API, sesje, zamówienia
shared/     schematy zod, typy, katalog, statusy zamówień (używane po obu stronach)
```

## Start

Wymaga Node 24+ (backend korzysta z wbudowanego `node:sqlite` i uruchamia TypeScript bez kompilacji).

```bash
npm install
cp backend/.env.example backend/.env   # lokalny config, w tym konto sklepu
npm run dev                            # API na :3001, frontend na http://localhost:5173
```

Konto sklepu (panel pod `/panel`) tworzy się przy pierwszym starcie z danych
`SEED_ADMIN_*` w `backend/.env`. Zmień je przed jakimkolwiek publicznym wdrożeniem.

## Funkcje

- **Sklep:** katalog z API, filtry i wyszukiwarka w URL, wyszukiwarka w nagłówku (⌘K), warianty
  kolorystyczne produktów (`?kolor=` w URL), stany magazynowe, koszyk w `localStorage`
- **Kasa w 3 krokach:** koszyk → dane → płatność. Działa też **bez konta**: gość dostaje link
  z tokenem (`/zamowienie/:id?token=…`), przez który podgląda, opłaca (atrapa) i anuluje zamówienie
- **Kody rabatowe:** liczone na serwerze, demo: `ZIMA10` (−10%) i `WITAJ20` (−20 zł od 100 zł)
- **Konto:** zamówienia, dane osobowe i zmiana hasła (wylogowuje inne sesje), adresy dostaw
  (domyślny adres, wybór w kasie), ulubione
- **Konta:** rejestracja, logowanie, sesje w ciasteczku httpOnly, hasła hashowane scryptem
- **Zamówienia:** ceny i dostępność liczone wyłącznie na serwerze, rezerwacja stanów, historia statusów
- **Statusy:** `oczekuje na płatność → opłacone → w realizacji → wysłane → dostarczone` oraz `anulowane`.
  Dozwolone przejścia są zdefiniowane w `shared/src/orders.ts`. Klient może anulować zamówienie
  do momentu rozpoczęcia realizacji, a po anulowaniu towar wraca na stan.
- **Panel sklepu:** statystyki, lista wszystkich zamówień z filtrem statusu, zmiana statusu z notatką,
  wiadomości z formularza kontaktowego
- **Kontakt:** formularz z walidacją i FAQ

## API

| Metoda       | Ścieżka                             | Dostęp                        |
| ------------ | ----------------------------------- | ----------------------------- |
| `GET`        | `/api/products`, `/:slug`           | wszyscy                       |
| `POST`       | `/api/auth/register`, `/login`      | wszyscy                       |
| `POST`       | `/api/auth/logout`                  | wszyscy                       |
| `GET`        | `/api/auth/me`                      | klient                        |
| `GET`        | `/api/orders`                       | klient                        |
| `POST`       | `/api/orders`                       | wszyscy (gość podaje `email`) |
| `GET`        | `/api/orders/:id?token=`            | właściciel lub token          |
| `POST`       | `/api/orders/:id/cancel`, `/pay`    | właściciel lub token          |
| `GET`        | `/api/discounts/:code`              | wszyscy                       |
| `PATCH`      | `/api/account/profile`              | klient                        |
| `POST`       | `/api/account/password`             | klient                        |
| `GET/POST`   | `/api/account/addresses`            | klient                        |
| `PUT/DELETE` | `/api/account/addresses/:id`        | klient                        |
| `GET`        | `/api/account/favorites`            | klient                        |
| `PUT/DELETE` | `/api/account/favorites/:productId` | klient                        |
| `POST`       | `/api/contact`                      | wszyscy                       |
| `GET`        | `/api/admin/stats`                  | sklep                         |
| `GET`        | `/api/admin/orders?status=`         | sklep                         |
| `PATCH`      | `/api/admin/orders/:id/status`      | sklep                         |
| `GET`        | `/api/admin/messages`               | sklep                         |

Błędy mają postać `{ "error": { "message": "...", "fields": { "pole": "komunikat" } } }`.

## Skrypty (z katalogu głównego)

| Komenda                 | Opis                                       |
| ----------------------- | ------------------------------------------ |
| `npm run dev`           | backend i frontend jednocześnie            |
| `npm run build`         | build frontendu                            |
| `npm start`             | backend w trybie produkcyjnym              |
| `npm run typecheck`     | TypeScript we wszystkich pakietach         |
| `npm run lint`          | ESLint (zero ostrzeżeń)                    |
| `npm run format`        | Prettier                                   |
| `npm test`              | Vitest (watch) dla wszystkich pakietów     |
| `npm run test:coverage` | testy z pokryciem                          |
| `npm run check`         | typecheck + lint + format + testy (pod CI) |

## Testy

- `shared`: maszyna stanów zamówień, schematy walidacji
- `backend`: testy API na bazie w pamięci (auth, uprawnienia, zamówienia, stany magazynowe)
- `frontend`: testy integracyjne z Testing Library, które rozmawiają z **prawdziwym API**
  podpiętym w miejsce `fetch` (`@lumora/backend/testing`), bez mocków odpowiedzi

## Produkcja

`npm run build`, potem w `backend/.env` ustaw `NODE_ENV=production` i `STATIC_DIR=../frontend/dist`.
Backend serwuje wtedy też zbudowany frontend. Ciasteczka sesji są wtedy oznaczane jako `Secure`,
więc aplikacja musi działać za HTTPS.

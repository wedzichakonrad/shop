/**
 * Append-only list of schema migrations. The index + 1 is stored in PRAGMA user_version,
 * so never edit or reorder an entry that has already shipped; add a new one instead.
 */
export const MIGRATIONS: readonly string[] = [
  `
  CREATE TABLE users (
    id            INTEGER PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    name          TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    created_at    TEXT NOT NULL
  );

  CREATE TABLE sessions (
    id         TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX sessions_user_id ON sessions(user_id);

  CREATE TABLE products (
    id          TEXT PRIMARY KEY,
    slug        TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    tagline     TEXT NOT NULL,
    description TEXT NOT NULL,
    category    TEXT NOT NULL,
    price       INTEGER NOT NULL CHECK (price >= 0),
    rating      REAL NOT NULL,
    is_new      INTEGER NOT NULL DEFAULT 0,
    stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    palette     TEXT NOT NULL,
    shape       TEXT NOT NULL,
    details     TEXT NOT NULL,
    position    INTEGER NOT NULL
  );

  CREATE TABLE orders (
    id             INTEGER PRIMARY KEY,
    number         TEXT UNIQUE,
    user_id        INTEGER NOT NULL REFERENCES users(id),
    status         TEXT NOT NULL,
    subtotal       INTEGER NOT NULL,
    shipping_cost  INTEGER NOT NULL,
    total          INTEGER NOT NULL,
    payment_method TEXT NOT NULL,
    shipping       TEXT NOT NULL,
    note           TEXT,
    created_at     TEXT NOT NULL,
    updated_at     TEXT NOT NULL
  );
  CREATE INDEX orders_user_id ON orders(user_id);
  CREATE INDEX orders_status ON orders(status);

  CREATE TABLE order_items (
    id           INTEGER PRIMARY KEY,
    order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id   TEXT NOT NULL REFERENCES products(id),
    product_name TEXT NOT NULL,
    unit_price   INTEGER NOT NULL,
    quantity     INTEGER NOT NULL CHECK (quantity > 0)
  );
  CREATE INDEX order_items_order_id ON order_items(order_id);

  CREATE TABLE order_events (
    id         INTEGER PRIMARY KEY,
    order_id   INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status     TEXT NOT NULL,
    note       TEXT,
    actor_id   INTEGER REFERENCES users(id),
    created_at TEXT NOT NULL
  );
  CREATE INDEX order_events_order_id ON order_events(order_id);

  CREATE TABLE contact_messages (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    topic      TEXT NOT NULL,
    message    TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  `, // v2: product colors and specs, guest checkout, discount codes, saved addresses and favorites.
  // SQLite cannot drop NOT NULL from orders.user_id, so the table is rebuilt (foreign keys are
  // switched off around migrations, see database.ts).
  `
  ALTER TABLE products ADD COLUMN colors TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE products ADD COLUMN specs  TEXT NOT NULL DEFAULT '{}';
  ALTER TABLE products ADD COLUMN care   TEXT NOT NULL DEFAULT '';

  CREATE TABLE orders_v2 (
    id                INTEGER PRIMARY KEY,
    number            TEXT UNIQUE,
    user_id           INTEGER REFERENCES users(id),
    email             TEXT NOT NULL,
    access_token_hash TEXT,
    status            TEXT NOT NULL,
    subtotal          INTEGER NOT NULL,
    discount          INTEGER NOT NULL DEFAULT 0,
    discount_code     TEXT,
    shipping_cost     INTEGER NOT NULL,
    total             INTEGER NOT NULL,
    payment_method    TEXT NOT NULL,
    shipping          TEXT NOT NULL,
    note              TEXT,
    created_at        TEXT NOT NULL,
    updated_at        TEXT NOT NULL
  );
  INSERT INTO orders_v2
    (id, number, user_id, email, status, subtotal, shipping_cost, total, payment_method, shipping, note, created_at, updated_at)
  SELECT o.id, o.number, o.user_id, u.email, o.status, o.subtotal, o.shipping_cost, o.total,
         o.payment_method, o.shipping, o.note, o.created_at, o.updated_at
  FROM orders o JOIN users u ON u.id = o.user_id;
  DROP TABLE orders;
  ALTER TABLE orders_v2 RENAME TO orders;
  CREATE INDEX orders_user_id ON orders(user_id);
  CREATE INDEX orders_status ON orders(status);

  ALTER TABLE order_items ADD COLUMN color_id   TEXT;
  ALTER TABLE order_items ADD COLUMN color_name TEXT;

  CREATE TABLE discount_codes (
    code         TEXT PRIMARY KEY,
    kind         TEXT NOT NULL CHECK (kind IN ('percent', 'amount')),
    value        INTEGER NOT NULL CHECK (value > 0),
    min_subtotal INTEGER NOT NULL DEFAULT 0,
    description  TEXT NOT NULL,
    active       INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE addresses (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label      TEXT NOT NULL,
    address    TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
  CREATE INDEX addresses_user_id ON addresses(user_id);

  CREATE TABLE favorites (
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES products(id),
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, product_id)
  );
  `,
]

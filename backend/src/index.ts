import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'

import { createApp } from './app.ts'
import { loadConfig } from './config.ts'
import { openDatabase } from './db/database.ts'
import { seedAdmin, seedCatalog, seedDiscounts } from './db/seed.ts'
import { createSessionStore } from './modules/auth/sessions.ts'
import { createUsersRepository } from './modules/auth/users.repository.ts'

const config = loadConfig()
const db = openDatabase(config.databasePath)

seedCatalog(db)
seedDiscounts(db)
createSessionStore(db).purgeExpired()

if (config.seedAdmin) {
  const created = await seedAdmin(createUsersRepository(db), config.seedAdmin)
  if (created) console.log(`Created shop account ${config.seedAdmin.email}`)
} else if (!config.isProduction) {
  console.warn('SEED_ADMIN_* not set: no shop account will be created. See backend/.env.example.')
}

const app = createApp({ db, secureCookies: config.isProduction })

// In production the API also serves the built frontend, with an SPA fallback to index.html.
if (config.staticDir && existsSync(config.staticDir)) {
  const root = resolve(config.staticDir)
  const indexHtml = readFileSync(join(root, 'index.html'), 'utf8')
  app.use('/*', serveStatic({ root }))
  app.get('*', (c) => c.html(indexHtml))
}

const server = serve({ fetch: app.fetch, port: config.port }, ({ port }) => {
  console.log(`Lumora API listening on http://localhost:${port}`)
})

const shutdown = () => {
  server.close()
  db.close()
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

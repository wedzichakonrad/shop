export interface Config {
  port: number
  databasePath: string
  isProduction: boolean
  staticDir: string | undefined
  seedAdmin: { email: string; name: string; password: string } | undefined
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const { SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = env

  return {
    port: Number(env.PORT ?? 3001),
    databasePath: env.DATABASE_PATH ?? 'data/lumora.db',
    isProduction: env.NODE_ENV === 'production',
    staticDir: env.STATIC_DIR,
    seedAdmin:
      SEED_ADMIN_EMAIL && SEED_ADMIN_PASSWORD
        ? {
            email: SEED_ADMIN_EMAIL.toLowerCase(),
            name: env.SEED_ADMIN_NAME ?? 'Lumora',
            password: SEED_ADMIN_PASSWORD,
          }
        : undefined,
  }
}

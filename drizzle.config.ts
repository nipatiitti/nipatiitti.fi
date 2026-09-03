import { defineConfig } from 'drizzle-kit'

/* Generate-only config: migrations are applied through wrangler (pnpm db:migrate),
   which authenticates via the wrangler login session. No credentials needed here. */
export default defineConfig({
  schema: './src/lib/server/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  verbose: true,
  strict: true,
})

import { defineConfig } from '@inlang/paraglide-js'

/* Read by both the Vite plugin and `pnpm i18n`, so dev, build and the type
   check all generate the same files. English lives at the root and Finnish
   under /fi, so every page has one address per language. */
export default defineConfig({
  outdir: './src/lib/paraglide',
  strategy: ['url', 'cookie', 'baseLocale'],
  emitTsDeclarations: true,
  emitReadme: false,
})

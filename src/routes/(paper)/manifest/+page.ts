import type { PageLoad } from './$types'

export const load: PageLoad = () => ({
  title: 'Manifest',
  kicker: "Ship's papers",
  cargo: ['svelte', 'typescript', 'tailwind', 'cloudflare', 'drizzle'],
})

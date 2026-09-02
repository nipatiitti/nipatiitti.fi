import type { PageLoad } from './$types'

export const load: PageLoad = () => ({
  title: 'Shipyard',
  kicker: 'How she is built',
  timbers: ['sveltekit', 'svelte 5', 'tailwind v4', 'cloudflare workers', 'd1', 'drizzle'],
})

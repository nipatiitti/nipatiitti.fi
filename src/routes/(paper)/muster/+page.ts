import type { PageLoad } from './$types'

export const load: PageLoad = () => ({
  title: 'Muster',
  kicker: 'All hands',
  signatures: [
    { name: 'Aino V.', date: '14 Aug 2026' },
    { name: 'Eemil K.', date: '9 Aug 2026' },
    { name: 'Sofia R.', date: '2 Aug 2026' },
  ],
})

import type { PageLoad } from './$types'

export const load: PageLoad = () => ({
  title: 'Tariff',
  kicker: 'Harbour dues',
  lines: [
    { service: 'Charter, full day', rate: 'On request' },
    { service: 'Pilotage, hourly', rate: 'On request' },
    { service: 'Salvage and refit', rate: 'On request' },
  ],
})

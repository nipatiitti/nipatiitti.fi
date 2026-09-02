import type { PageLoad } from './$types'

export const load: PageLoad = () => ({
  title: 'Log',
  kicker: 'Voyage entries',
  entries: [
    {
      date: '28 Aug 2026',
      title: 'Shakedown cruise',
      blurb: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum sed arcu non odio euismod lacinia.',
    },
    {
      date: '12 Aug 2026',
      title: 'Laying the keel',
      blurb: 'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.',
    },
  ],
})

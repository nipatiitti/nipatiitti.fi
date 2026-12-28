/* Maanmittauslaitos open data services. The key goes in as HTTP Basic auth,
   never in a URL. It is the same free key the basemap uses. */

const key = process.env.PUBLIC_MML_API_KEY
if (!key) throw new Error('PUBLIC_MML_API_KEY is not set. Run this through pnpm data:pull, which loads .env')

export const mmlAuth = { authorization: `Basic ${btoa(`${key}:`)}` }

export const MML_LICENCE = { holder: 'National Land Survey of Finland', licence: 'CC BY 4.0' }

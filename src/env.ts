/* Typed environment variables (SvelteKit 3): every variable is declared here
   and imported from $app/env/public or $app/env/private. Values live in .env,
   mirrored without values in .env.example. */

import { defineEnvVars } from '@sveltejs/kit/env'

export const variables = defineEnvVars({
  PUBLIC_MML_API_KEY: {
    public: true,
    static: true,
    description:
      'Maanmittauslaitos basemap key, public by design: it ships in the client bundle with every map request',
  },
})

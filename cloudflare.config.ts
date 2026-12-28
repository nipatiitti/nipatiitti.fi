import { bindings, defineConfig } from 'cf/config'

/* The adapter supplies the entrypoint and the static assets */
export default defineConfig({
  worker: {
    name: 'nipatiitti-fi',
    compatibilityDate: '2026-09-01',
    compatibilityFlags: ['nodejs_als'],
    workersDev: true,
    previewUrls: true,
    env: {
      nipatiitti_fi: bindings.d1({
        name: 'nipatiitti-fi',
        id: 'b3d0efc9-0926-4d2f-92f1-036724af0d65',
        // One database everywhere: dev binds to the remote production D1
        dev: { remote: true },
      }),
    },
  },
})

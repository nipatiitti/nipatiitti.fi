<script lang="ts">
  import '@fontsource/darker-grotesque/latin-700.css'
  import '@fontsource/darker-grotesque/latin-900.css'
  import '@fontsource/darker-grotesque/latin-ext-700.css'
  import '@fontsource/darker-grotesque/latin-ext-900.css'
  import '@fontsource/ibm-plex-sans/latin-400.css'
  import './layout.css'
  import favicon from '#lib/assets/favicon.svg'
  import { m } from '#lib/paraglide/messages.js'
  import { OWNER } from '#lib/site.js'
  import SiteHeader from './SiteHeader.svelte'

  let { children } = $props()
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <title>{OWNER}</title>
  <meta name="description" content={m.home_description()} />
</svelte:head>

<SiteHeader />
{@render children()}

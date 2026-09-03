<script lang="ts">
  import { Button, CoordLabel } from '#lib/ui'
  import { formatFix, locationFor } from './locations'
</script>

<svelte:head>
  <meta name="description" content="Portfolio of Niilo Jaakkola, charted in Tampere" />
</svelte:head>

<!-- The chart table: the map is the page, the hero floats as a note pinned to it -->
<main class="mx-auto w-full max-w-5xl px-6 pt-28 pb-24">
  <section class="pointer-events-auto max-w-md bg-land p-8 shadow-card">
    <CoordLabel fix="FIX">{formatFix(locationFor('/'))}</CoordLabel>
    <h1 class="my-4 text-h1">Built to race, <em class="text-signal">charted to last.</em></h1>
    <p class="mb-6 text-body-sm text-ink-soft">
      Lorem ipsum dolor sit amet, consectetur adipiscing elit. The fleet lies moored along the road from Naantali,
      newest vessels at anchor around this note.
    </p>
    <div class="flex flex-wrap gap-3">
      <Button href="/fleet">View work</Button>
      <Button variant="ghost" href="/hail">Hire me</Button>
    </div>
  </section>
</main>

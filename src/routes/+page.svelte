<script lang="ts">
  import { Button, CoordLabel } from '#lib/ui'
</script>

<svelte:head>
  <meta name="description" content="Portfolio of Niilo Jaakkola, charted in Tampere" />
</svelte:head>

<!-- The chart table: the map is the page, the hero floats as a note pinned to it -->
<main class="mx-auto w-full max-w-5xl px-6 pt-28 pb-24">
  <section class="pointer-events-auto max-w-md bg-land p-8 shadow-card">
    <CoordLabel fix="FIX">61°29′53″N 23°45′39″E</CoordLabel>
    <h1 class="my-4 text-h1">Built to race, <em class="text-signal">charted to last.</em></h1>
    <p class="mb-6 text-body-sm text-ink-soft">
      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Project islands surface on this chart soon.
    </p>
    <div class="flex flex-wrap gap-3">
      <Button>View work</Button>
      <Button variant="ghost">Hire me</Button>
    </div>
  </section>
</main>

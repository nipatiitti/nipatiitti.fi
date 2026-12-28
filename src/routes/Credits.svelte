<script lang="ts">
  import { m } from '#lib/paraglide/messages.js'
  import scene from '#lib/scene/scene.json'

  const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/'

  const sources = $derived([
    { data: m.credits_photo({ year: scene.pastYear }), owner: m.credits_city() },
    { data: m.credits_photo({ year: scene.presentYear }), owner: m.credits_city() },
    { data: m.credits_laser({ year: scene.scanned.slice(0, 4) }), owner: m.credits_survey() },
    { data: m.credits_buildings(), owner: m.credits_city() },
  ])
</script>

<footer
  class="bg-page pt-3 pr-page pb-[max(0.875rem,env(safe-area-inset-bottom))] pl-page font-sans text-credit text-ink-quiet sm:w-fit sm:pr-6"
>
  <ul class="grid grid-cols-2 gap-x-5 gap-y-1.5 sm:flex sm:flex-wrap sm:gap-x-7">
    {#each sources as { data, owner } (data)}
      <li class="flex flex-col sm:flex-row sm:gap-x-1.5">
        <span>{data}</span>
        <span>{owner}</span>
      </li>
    {/each}
    <li>
      <!-- The padding makes the tap target larger than the text without moving it -->
      <a
        href={LICENSE_URL}
        rel="license"
        class="pointer-events-auto -mx-2 -my-3.5 inline-block px-2 py-3.5 underline underline-offset-3 hover:decoration-present hover:decoration-2"
      >
        {m.credits_license()}
      </a>
    </li>
  </ul>
</footer>

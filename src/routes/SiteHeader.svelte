<script lang="ts">
  import { page } from '$app/state'
  import { SignalFlags } from '#lib/ui'
  import { navLocations } from './locations'

  let current = $derived(page.url.pathname)
</script>

<header class="pointer-events-auto fixed inset-x-0 top-0 z-20 bg-land/85 backdrop-blur-sm">
  <div class="mx-auto w-full max-w-5xl px-6 pt-5">
    <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
      <a href="/" class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span class="archive-label text-ink">Niilo Jaakkola</span>
        <SignalFlags text="NIILO" decorative size="1.1em" />
      </a>
      <nav aria-label="Site" class="flex flex-wrap items-center gap-x-5 gap-y-1" data-sveltekit-preload-data="hover">
        {#each navLocations as location (location.href)}
          <a
            href={location.href}
            aria-current={current === location.href ? 'page' : undefined}
            class={[
              'archive-label transition-colors duration-100 hover:text-signal',
              current === location.href ? 'text-signal' : 'text-ink',
            ]}
          >
            {location.label}
          </a>
        {/each}
      </nav>
    </div>
    <div class="mt-4 h-[5px] border-t-2 border-b border-ink"></div>
  </div>
</header>

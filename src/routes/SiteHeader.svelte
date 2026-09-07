<script lang="ts">
  import { browser } from '$app/env'
  import { page } from '$app/state'
  import { RhumbLines, SignalFlags, paperLand } from '#lib/ui'
  import { formatFix, locationFor, navLocations } from './locations'

  let current = $derived(page.url.pathname)

  /* Below md the nav folds into the chart index sheet. Without JS the fold never
     happens, so the plain wrapping nav stays and every visitor keeps navigation. */
  let dialog = $state<HTMLDialogElement>()
  let open = $state(false)

  const indexLocations = [locationFor('/'), ...navLocations]

  $effect(() => {
    if (!dialog) return
    if (open) dialog.showModal()
    else dialog.close()
  })

  /* The index covers the viewport; the document must not scroll the camera under it */
  $effect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  })
</script>

<header class="pointer-events-auto fixed inset-x-0 top-0 z-20 bg-land/85 backdrop-blur-sm">
  <div class="mx-auto w-full max-w-5xl px-4 pt-4 sm:px-6 sm:pt-5">
    <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
      <a href="/" class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span class="archive-label text-ink">Niilo Jaakkola</span>
        <SignalFlags text="NIILO" decorative size="1.1em" />
      </a>
      <nav
        aria-label="Site"
        class={['items-center gap-x-5 gap-y-1', browser ? 'hidden md:flex' : 'flex flex-wrap']}
        data-sveltekit-preload-data="hover"
      >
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
      <button
        type="button"
        onclick={() => (open = true)}
        class={[
          'archive-label text-ink transition-colors duration-100 hover:text-signal',
          browser ? 'md:hidden' : 'hidden',
        ]}
      >
        Index
      </button>
    </div>
    <div class="mt-4 h-[5px] border-t-2 border-b border-ink"></div>
  </div>
</header>

<!-- The chart index: the full nav laid out as a chart's index page. Native dialog for
     the focus trap, Escape, and inert background. -->
<dialog
  bind:this={dialog}
  onclose={() => (open = false)}
  aria-label="Chart index"
  class="pointer-events-auto m-0 h-dvh max-h-none w-screen max-w-none bg-land text-ink"
>
  {#if open}
    <div class="relative flex h-full flex-col overflow-hidden px-6 py-5" in:paperLand>
      <RhumbLines x="82%" y="86%" size={210} opacity={0.22} />
      <div class="flex items-center justify-between">
        <span class="archive-caption text-ink-soft">Chart index</span>
        <button
          type="button"
          onclick={() => (open = false)}
          class="archive-label text-ink transition-colors duration-100 hover:text-signal"
        >
          Close
        </button>
      </div>
      <div class="mt-3 h-[5px] border-t-2 border-b border-ink"></div>
      <!-- min-h-0 lets the list shrink and scroll on short screens; the header
           row above and the colophon row below stay pinned -->
      <nav
        aria-label="Site"
        class="mt-10 flex min-h-0 flex-col gap-7 overflow-y-auto"
        data-sveltekit-preload-data="hover"
      >
        {#each indexLocations as location (location.href)}
          <a
            href={location.href}
            onclick={() => (open = false)}
            aria-current={current === location.href ? 'page' : undefined}
            class="group flex items-baseline justify-between gap-4"
          >
            <span
              class={[
                'archive-label text-[1.375rem] transition-colors duration-100 group-hover:text-signal',
                current === location.href ? 'text-signal' : 'text-ink',
              ]}
            >
              {location.label}
            </span>
            <span class="archive-caption text-ink-faint">{formatFix(location)}</span>
          </a>
        {/each}
      </nav>
      <div class="mt-auto flex items-baseline justify-between">
        <span class="archive-caption text-ink-faint">Charted in Tampere</span>
        <a
          href="/design"
          onclick={() => (open = false)}
          class="archive-caption text-ink-soft transition-colors duration-100 hover:text-signal"
        >
          Design system
        </a>
      </div>
    </div>
  {/if}
</dialog>

<script lang="ts">
  import { pageHref } from '#lib/links.js'
  import { m } from '#lib/paraglide/messages.js'
  import { getLocale, type Locale } from '#lib/paraglide/runtime.js'
  import NavLink from '#lib/ui/NavLink.svelte'
  import { page } from '$app/state'

  const LANGUAGES: Locale[] = ['fi', 'en']
</script>

<nav aria-label={m.nav_language()} class="bg-page sm:px-slab">
  <ul class="flex uppercase">
    {#each LANGUAGES as locale (locale)}
      {const active = $derived(locale === getLocale())}
      <li>
        <NavLink
          href={pageHref(page.url.pathname, locale)}
          hreflang={locale}
          aria-current={active ? 'true' : undefined}
          data-sveltekit-reload
          class={active ? 'text-ink' : 'text-ink-quiet'}
        >
          {locale}
        </NavLink>
      </li>
    {/each}
  </ul>
</nav>

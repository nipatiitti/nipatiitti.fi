<script lang="ts">
  import { pageHref } from '#lib/links.js'
  import { m } from '#lib/paraglide/messages.js'
  import { OWNER } from '#lib/site.js'
  import LanguageSwitch from '#lib/ui/LanguageSwitch.svelte'
  import NavLink from '#lib/ui/NavLink.svelte'
</script>

<!-- The slabs reach past their text, so the text lines up with the page's edge -->
<header
  class="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-between px-[calc(var(--spacing-page)-var(--spacing-slab))] font-display text-nav"
>
  <nav aria-label={m.nav_main()} class="flex gap-2 bg-page pl-slab sm:gap-5 sm:pr-slab">
    <NavLink href={pageHref('/')}>{OWNER}</NavLink>
    <ul class="flex sm:gap-2">
      <li><NavLink href={pageHref('/work')}>{m.nav_work()}</NavLink></li>
      <li><NavLink href={pageHref('/cv')}>{m.nav_cv()}</NavLink></li>
    </ul>
  </nav>
  <LanguageSwitch />
</header>

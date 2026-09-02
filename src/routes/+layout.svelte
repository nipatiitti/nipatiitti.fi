<script lang="ts">
  import '@fontsource/im-fell-english/400.css'
  import '@fontsource/im-fell-english/400-italic.css'
  import '@fontsource/gudea/400.css'
  import '@fontsource/gudea/400-italic.css'
  import '@fontsource/gudea/700.css'
  import '@fontsource/special-elite/400.css'
  import './layout.css'
  import favicon from '#lib/assets/favicon.svg'

  let { children } = $props()
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
{@render children()}

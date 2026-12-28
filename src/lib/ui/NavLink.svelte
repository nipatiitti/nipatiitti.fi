<script lang="ts">
  import type { HTMLAnchorAttributes } from 'svelte/elements'

  let { children, class: className, ...rest }: HTMLAnchorAttributes = $props()
</script>

<!-- The type face and size come from the surrounding element -->
<a
  {...rest}
  class={[
    'group pointer-events-auto inline-flex min-h-tap min-w-tap items-center justify-center whitespace-nowrap',
    className,
  ]}
>
  <span class="border-b-2 border-transparent py-1 group-hover:border-present group-aria-[current=true]:border-current">
    {@render children?.()}
  </span>
</a>

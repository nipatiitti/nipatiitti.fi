<script lang="ts">
  import Scene from '#lib/scene/Scene.svelte'
  import Credits from './Credits.svelte'
  import PitchSheet from './PitchSheet.svelte'
</script>

<Scene />

<!-- Lets the pointer through to the scene. The sheet and the links opt back in.
     Nothing here may start a stacking context, or the sheet's veil stops blending with the scene -->
<div class="pointer-events-none relative flex min-h-dvh flex-col gap-4 pt-tap lg:gap-2.5">
  <main class="relative mt-4 min-h-48 flex-1">
    <PitchSheet />
  </main>
  <Credits />
</div>

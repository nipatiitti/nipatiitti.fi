<script lang="ts">
  /* The renderer and its data load after the page has painted, in a chunk of their own */
  const stage = (canvas: HTMLCanvasElement) => {
    let stop: (() => void) | undefined
    let gone = false
    import('./stage.ts')
      .then(({ startStage }) => startStage(canvas))
      .then((stopStage) => {
        if (gone) stopStage?.()
        else stop = stopStage
      })
      .catch((error: unknown) => console.error('The scene could not start', error))
    return () => {
      gone = true
      stop?.()
    }
  }
</script>

<!-- The scene reads its colours from these properties: see palette.ts -->
<canvas
  class="fixed inset-0 h-full w-full cursor-grab touch-pan-y opacity-0 transition-opacity duration-1000 [--scene-page:var(--color-page)] [--scene-past:var(--color-past)] [--scene-present:var(--color-present)] active:cursor-grabbing data-ready:opacity-100 motion-reduce:transition-none"
  aria-hidden="true"
  {@attach stage}
></canvas>

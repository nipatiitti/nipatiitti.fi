<script lang="ts">
  let { children } = $props()
</script>

<!-- The paper sheet: pages render inside it knowing nothing about the chart behind.
     The margins let the chart show around the sheet while scroll keeps it pinned to the map. -->
<main class="mx-auto w-full max-w-2xl px-4 pt-28 pb-24 sm:px-6">
  <div class="pointer-events-auto bg-land px-7 py-10 shadow-card sm:px-12">
    {@render children()}
  </div>
</main>

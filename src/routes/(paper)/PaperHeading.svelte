<script lang="ts">
  import { ChartRule, SignalFlags } from '#lib/ui'

  interface Props {
    kicker: string
    title: string
  }

  let { kicker, title }: Props = $props()
</script>

<!-- Shared heading for logbook spreads: kicker, flagged title, rule -->
<header class="space-y-3">
  <span class="archive-caption text-ink-soft">{kicker}</span>
  <div class="flex items-center gap-3">
    <SignalFlags text={title.slice(0, 1)} decorative size="1.1em" />
    <h2 class="text-h2">{title}</h2>
  </div>
  <ChartRule />
</header>

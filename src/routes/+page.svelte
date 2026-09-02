<script lang="ts">
  import {
    Badge,
    Button,
    Cartouche,
    ChartRule,
    Checkbox,
    CoordLabel,
    Input,
    InsetCard,
    RhumbLines,
    Select,
    SignalFlags,
    Switch,
    Tag,
  } from '#lib/ui'

  let name = $state('')
  let vessel = $state('Sloop')
  let urgent = $state(false)
  let running = $state(true)
  let activeTag = $state('svelte')

  const tags = ['svelte', 'tailwind', 'cloudflare', 'drizzle']
</script>

<svelte:head>
  <title>Nipatiitti Design System</title>
</svelte:head>

<main class="mx-auto max-w-5xl space-y-16 px-6 py-12">
  <section class="relative overflow-hidden bg-water dot-grid p-12 shadow-card chart-border">
    <RhumbLines x="82%" y="50%" size={380} opacity={0.3} />
    <div class="flex flex-wrap items-baseline gap-x-6">
      <CoordLabel fix="FIX">61°29′53″N 23°45′39″E</CoordLabel>
      <span class="archive-label text-ink-soft">Tampere, Finland</span>
    </div>
    <h1 class="my-4 max-w-[15ch] text-hero">Built to race, <em class="text-signal">charted to last.</em></h1>
    <div class="flex flex-wrap gap-3">
      <Button>View work</Button>
      <Button variant="ghost">Hire me</Button>
    </div>
  </section>

  <section class="space-y-4">
    <h2 class="text-h2">Buttons</h2>
    <ChartRule />
    <div class="flex flex-wrap items-center gap-3">
      <Button>Primary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="signal">Signal</Button>
      <Button disabled>Disabled</Button>
      <Button size="sm">Small</Button>
      <Button size="lg">Large</Button>
    </div>
  </section>

  <section class="space-y-4">
    <h2 class="text-h2">Tags and badges</h2>
    <ChartRule />
    <div class="flex flex-wrap items-center gap-2">
      {#each tags as tag (tag)}
        <Tag active={activeTag === tag} onclick={() => (activeTag = tag)}>{tag}</Tag>
      {/each}
      <Tag>static</Tag>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <Badge>Neutral</Badge>
      <Badge tone="signal">Signal</Badge>
      <Badge tone="gold">Gold</Badge>
      <Badge tone="ok">Ok</Badge>
    </div>
  </section>

  <section class="space-y-6">
    <h2 class="text-h2">Signal flags</h2>
    <ChartRule />
    <div class="flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
      <span class="archive-label">Niilo Jaakkola</span>
      <SignalFlags text="NIILO" size="1.5em" />
    </div>
    <div class="flex items-center gap-3">
      <SignalFlags text="B" decorative size="1.3em" />
      <h3 class="text-h3">Blog</h3>
    </div>
    <div class="space-y-2 pt-2">
      <SignalFlags text="ABCDEFGHIJKLM" decorative size="1.4em" />
      <SignalFlags text="NOPQRSTUVWXYZ" decorative size="1.4em" />
      <SignalFlags text="0123456789" decorative size="1.4em" />
    </div>
  </section>

  <section class="space-y-4">
    <h2 class="text-h2">Form controls</h2>
    <ChartRule />
    <div class="grid max-w-2xl gap-6 sm:grid-cols-2">
      <Input label="Skipper" hint="Full name as logged" bind:value={name} placeholder="Niilo Jaakkola" />
      <Select label="Vessel class" options={['Sloop', 'Ketch', 'Yawl', 'Catboat']} bind:value={vessel} />
    </div>
    <div class="flex flex-wrap gap-8">
      <Checkbox label="Urgent" bind:checked={urgent} />
      <Switch label="Running lights" bind:checked={running} />
      <Checkbox label="Locked" disabled />
    </div>
  </section>

  <section class="space-y-4">
    <h2 class="text-h2">Cards</h2>
    <ChartRule />
    <div class="grid gap-8 sm:grid-cols-2">
      <InsetCard caption="Case 01" captionRight="Taalintehdas" hoverable>
        <h3 class="mb-2 text-h3">Fairway traffic explorer</h3>
        <p class="text-body-sm text-ink-soft">Real time AIS vessel positions on a living chart of the archipelago.</p>
        <div class="mt-3 flex gap-2"><Tag>maplibre-gl</Tag><Tag>websockets</Tag></div>
      </InsetCard>
      <Cartouche kicker="Est. 2026" title="Nipatiitti" subtitle="Charted in Tampere" />
    </div>
  </section>
</main>

<script lang="ts">
  import { Button, Input, Select } from '#lib/ui'
  import PaperHeading from '../PaperHeading.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  let name = $state('')
  let returnAddress = $state('')
  /* The first subject is only the form field's starting value; the field is user-owned after that */
  // svelte-ignore state_referenced_locally
  let subject = $state(data.subjects[0])
</script>

<article class="space-y-6">
  <PaperHeading kicker={data.kicker} title={data.title} />
  <p class="text-body-sm text-ink-soft">
    Lorem ipsum dolor sit amet, consectetur adipiscing elit. The form is not yet wired to shore.
  </p>
  <form class="grid max-w-lg gap-5">
    <Input label="Vessel" hint="Your name" bind:value={name} placeholder="S/Y Example" />
    <Input label="Return address" hint="Where to send the reply" bind:value={returnAddress} placeholder="you@sea.fi" />
    <Select label="Nature of hail" options={data.subjects} bind:value={subject} />
    <div>
      <Button type="submit" disabled>Send signal</Button>
    </div>
  </form>
</article>

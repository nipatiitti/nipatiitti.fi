<script lang="ts">
  import { Input, Tag } from '#lib/ui'
  import PaperHeading from '../PaperHeading.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  let query = $state('')
  let selected = $state<string[]>([])

  /* Lowercased so a language like Svelte and the topic svelte read as one rig */
  const techsOf = (project: PageData['projects'][number]) =>
    [project.language, ...project.topics, ...project.languages]
      .filter((tech): tech is string => tech !== null)
      .map((tech) => tech.toLowerCase())

  const technologies = $derived([...new Set(data.projects.flatMap(techsOf))].sort())

  const visible = $derived(
    data.projects.filter((project) => {
      const haystack = `${project.name} ${project.description ?? ''}`.toLowerCase()
      if (query && !haystack.includes(query.trim().toLowerCase())) return false
      return selected.every((tech) => techsOf(project).includes(tech))
    }),
  )

  const toggle = (tech: string) => {
    selected = selected.includes(tech) ? selected.filter((entry) => entry !== tech) : [...selected, tech]
  }
</script>

<article class="space-y-6">
  <PaperHeading kicker={data.kicker} title={data.title} />
  <p class="text-body-sm text-ink-soft">
    Every public vessel from the yard, hauled in from GitHub and laid along the road from Naantali to Tampere. The
    oldest hull rests at the harbor where the voyage began.
  </p>

  <Input label="Search the register" placeholder="Name or description" bind:value={query} type="search" />

  <div class="space-y-2">
    <span class="archive-caption text-ink-soft">Rigged with</span>
    <div class="flex flex-wrap gap-2">
      {#each technologies as tech (tech)}
        <Tag active={selected.includes(tech)} onclick={() => toggle(tech)}>{tech}</Tag>
      {/each}
    </div>
  </div>

  <p class="archive-caption text-ink-faint" aria-live="polite">
    {visible.length} of {data.projects.length} vessels shown
  </p>

  {#if visible.length > 0}
    <ul class="grid gap-4 sm:grid-cols-2">
      {#each visible as project (project.slug)}
        <li>
          <a
            href="/fleet/{project.slug}"
            data-sveltekit-preload-data="hover"
            class="group flex h-full flex-col gap-2 bg-inset p-4 shadow-card transition-shadow duration-100 chart-border hover:shadow-card-hover"
          >
            <span class="archive-label text-ink transition-colors duration-100 group-hover:text-signal">
              {project.name}
            </span>
            {#if project.description}
              <span class="text-body-sm text-ink-soft">{project.description}</span>
            {/if}
            <span class="mt-auto flex items-baseline justify-between pt-2">
              <span class="archive-caption text-ink-faint">Commissioned {project.year}</span>
              <span class="archive-caption text-ink-faint">
                {#if project.language}{project.language}
                {/if}
                {#if project.stars > 0}
                  {project.stars}
                  <span aria-hidden="true">&#9733;</span>{/if}
              </span>
            </span>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="text-body-sm text-ink-soft">No vessel in the register matches. Ease the filters and look again.</p>
  {/if}
</article>

import { error } from '@sveltejs/kit'
import { fleetContext, listProjects } from '#lib/server/github.js'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ platform, fetch }) => {
  const ctx = fleetContext(platform, fetch)
  if (!ctx) error(503, 'The fleet register is ashore for maintenance')
  const projects = await listProjects(ctx)
  return {
    title: 'Fleet',
    kicker: 'Every vessel launched from the yard',
    /* Newest hull first in the register; the chart keeps the voyage order */
    projects: projects
      .toReversed()
      .map(({ slug, name, description, language, topics, languages, stars, createdAt }) => ({
        slug,
        name,
        description,
        language,
        topics,
        languages: Object.keys(languages ?? {}),
        stars,
        year: createdAt.slice(0, 4),
      })),
  }
}

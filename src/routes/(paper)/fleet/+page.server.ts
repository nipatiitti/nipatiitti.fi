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
    projects: projects.map(({ slug, name, description, language, topics, stars, createdAt }) => ({
      slug,
      name,
      description,
      language,
      topics,
      stars,
      year: createdAt.slice(0, 4),
    })),
  }
}

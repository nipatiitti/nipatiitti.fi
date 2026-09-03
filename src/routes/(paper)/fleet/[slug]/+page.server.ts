import { error } from '@sveltejs/kit'
import { fleetContext, papersFor, projectBySlug, GITHUB_USER } from '#lib/server/github.js'
import type { PageServerLoad } from './$types'

const IN_SERVICE_MS = 365 * 24 * 60 * 60 * 1000

export const load: PageServerLoad = async ({ params, platform, fetch }) => {
  const ctx = fleetContext(platform, fetch)
  if (!ctx) error(503, 'The fleet register is ashore for maintenance')
  const row = await projectBySlug(ctx.db, params.slug)
  if (!row) error(404, 'No vessel at this fix')
  const papers = await papersFor(ctx, row)
  return {
    title: row.name,
    year: row.createdAt.slice(0, 4),
    description: row.description,
    language: row.language,
    topics: row.topics,
    stars: row.stars,
    inService: Date.now() - new Date(row.pushedAt).getTime() < IN_SERVICE_MS,
    homepage: row.homepage,
    githubUrl: `https://github.com/${GITHUB_USER}/${row.name}`,
    ...papers,
  }
}

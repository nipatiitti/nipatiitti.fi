import { fleetFix } from '#lib/chart/track.js'
import { fleetContext, listProjects } from '#lib/server/github.js'
import type { LayoutServerLoad } from './$types'
import type { FleetStop } from './locations'

/* Every page needs the fleet's stops so the sheets ride the chart and project
   papers resolve their fixes. If the register is unreachable the chart still
   works, only the fleet stays in harbor. */
export const load: LayoutServerLoad = async ({ platform, fetch }) => {
  const ctx = fleetContext(platform, fetch)
  if (!ctx) return { fleet: [] as FleetStop[] }
  try {
    const projects = await listProjects(ctx)
    return {
      fleet: projects.map((project, index): FleetStop => ({
        href: `/fleet/${project.slug}`,
        label: project.name,
        nav: false,
        year: project.createdAt.slice(0, 4),
        language: project.language,
        stars: project.stars,
        ...fleetFix(index, projects.length),
      })),
    }
  } catch (error) {
    console.error('fleet unavailable', error)
    return { fleet: [] as FleetStop[] }
  }
}

/* The fleet's supply line: public GitHub repos cached in D1, served stale while
   revalidating in the background so GitHub's rate limit never touches a visitor. */

import { and, asc, eq, notInArray } from 'drizzle-orm'
import { getDb } from './db'
import { project } from './db/schema'

const API = 'https://api.github.com'
export const GITHUB_USER = 'nipatiitti'
const STALE_MS = 60 * 60 * 1000

type Db = ReturnType<typeof getDb>

/** Everything a load needs to talk to the cache and GitHub. */
export interface FleetContext {
  db: Db
  fetch: typeof globalThis.fetch
  waitUntil: (promise: Promise<unknown>) => void
  token?: string
}

/** Built from a request's platform; undefined when no D1 binding exists (build time). */
export const fleetContext = (
  platform: App.Platform | undefined,
  fetch: typeof globalThis.fetch,
): FleetContext | undefined => {
  if (!platform?.env) return undefined
  return {
    db: getDb(platform.env.nipatiitti_fi),
    fetch,
    waitUntil: (promise) => platform.ctx.waitUntil(promise.catch((error) => console.error('fleet sync failed', error))),
    token: (platform.env as { GITHUB_TOKEN?: string }).GITHUB_TOKEN,
  }
}

interface GithubRepo {
  id: number
  name: string
  description: string | null
  language: string | null
  topics?: string[]
  stargazers_count: number
  homepage: string | null
  created_at: string
  pushed_at: string
  fork: boolean
}

/** Forks are other people's hulls; only original vessels join the fleet. */
export const isVessel = (repo: Pick<GithubRepo, 'fork'>): boolean => !repo.fork

export const slugFor = (name: string): string => name.toLowerCase()

/* Matches URLs that must not be rewritten: a scheme, protocol-relative, or in-page */
const absolute = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i

/** GitHub renders README paths relative to the repo; on our chart they must point home. */
export const rewriteReadmeHtml = (html: string, repo: string): string =>
  html.replace(/(src|href)="([^"]*)"/g, (match, attr: string, url: string) => {
    if (url === '' || absolute.test(url)) return match
    const path = url.replace(/^(?:\.\/|\/)/, '')
    const base =
      attr === 'src'
        ? `https://raw.githubusercontent.com/${GITHUB_USER}/${repo}/HEAD/`
        : `https://github.com/${GITHUB_USER}/${repo}/blob/HEAD/`
    return `${attr}="${base}${path}"`
  })

const headers = (accept: string, token?: string) => ({
  accept,
  'user-agent': 'nipatiitti.fi',
  'x-github-api-version': '2022-11-28',
  ...(token && { authorization: `Bearer ${token}` }),
})

/** Refreshes the register from GitHub: upsert every vessel, strike removed ones.
    Each vessel's language breakdown rides along so the register's rig tags stay
    complete; a failed languages call leaves the cached breakdown standing. */
export const syncProjects = async ({ db, fetch, token }: FleetContext): Promise<void> => {
  const response = await fetch(`${API}/users/${GITHUB_USER}/repos?per_page=100&sort=created&direction=asc`, {
    headers: headers('application/vnd.github+json', token),
  })
  if (!response.ok) throw new Error(`GitHub repos request failed: ${response.status}`)
  const repos = ((await response.json()) as GithubRepo[]).filter(isVessel)
  if (repos.length === 0) return
  const breakdowns = await Promise.all(
    repos.map(async (repo) => {
      const languages = await fetch(`${API}/repos/${GITHUB_USER}/${repo.name}/languages`, {
        headers: headers('application/vnd.github+json', token),
      })
      return languages.ok ? ((await languages.json()) as Record<string, number>) : undefined
    }),
  )
  const syncedAt = Date.now()
  const rows = repos.map((repo, index) => ({
    id: repo.id,
    slug: slugFor(repo.name),
    name: repo.name,
    description: repo.description,
    language: repo.language,
    topics: repo.topics ?? [],
    stars: repo.stargazers_count,
    homepage: repo.homepage || null,
    createdAt: repo.created_at,
    pushedAt: repo.pushed_at,
    syncedAt,
    ...(breakdowns[index] && { languages: breakdowns[index] }),
  }))
  await db.batch([
    db.delete(project).where(
      notInArray(
        project.id,
        rows.map((row) => row.id),
      ),
    ),
    /* Upsert mirrors GitHub's fields only; hidden and the cached README stay ours */
    ...rows.map(({ id, ...mirrored }) =>
      db
        .insert(project)
        .values({ id, ...mirrored })
        .onConflictDoUpdate({ target: project.id, set: mirrored }),
    ),
  ])
}

const summary = {
  id: project.id,
  slug: project.slug,
  name: project.name,
  description: project.description,
  language: project.language,
  topics: project.topics,
  languages: project.languages,
  stars: project.stars,
  homepage: project.homepage,
  createdAt: project.createdAt,
  pushedAt: project.pushedAt,
  syncedAt: project.syncedAt,
}

const selectSummaries = (db: Db) =>
  db.select(summary).from(project).where(eq(project.hidden, false)).orderBy(asc(project.createdAt), asc(project.id))

export type ProjectSummary = Awaited<ReturnType<typeof selectSummaries>>[number]

/** Visible vessels, oldest first. Serves the cache; first boot syncs in-request,
    a stale cache refreshes behind the response. */
export const listProjects = async (ctx: FleetContext): Promise<ProjectSummary[]> => {
  let rows = await selectSummaries(ctx.db)
  if (rows.length === 0) {
    await syncProjects(ctx)
    rows = await selectSummaries(ctx.db)
  } else if (Date.now() - Math.min(...rows.map((row) => row.syncedAt)) > STALE_MS) {
    ctx.waitUntil(syncProjects(ctx))
  }
  return rows
}

export const projectBySlug = (db: Db, slug: string) =>
  db
    .select()
    .from(project)
    .where(and(eq(project.slug, slug), eq(project.hidden, false)))
    .get()

export interface VesselPapers {
  readmeHtml: string
  languages: Record<string, number>
}

const syncPapers = async (
  { db, fetch, token }: FleetContext,
  row: { id: number; name: string },
): Promise<VesselPapers> => {
  const [readmeResponse, languagesResponse] = await Promise.all([
    fetch(`${API}/repos/${GITHUB_USER}/${row.name}/readme`, {
      headers: headers('application/vnd.github.html+json', token),
    }),
    fetch(`${API}/repos/${GITHUB_USER}/${row.name}/languages`, {
      headers: headers('application/vnd.github+json', token),
    }),
  ])
  if (!readmeResponse.ok && readmeResponse.status !== 404)
    throw new Error(`GitHub readme request failed: ${readmeResponse.status}`)
  if (!languagesResponse.ok && languagesResponse.status !== 404)
    throw new Error(`GitHub languages request failed: ${languagesResponse.status}`)
  const papers: VesselPapers = {
    readmeHtml: readmeResponse.status === 404 ? '' : rewriteReadmeHtml(await readmeResponse.text(), row.name),
    languages: languagesResponse.status === 404 ? {} : ((await languagesResponse.json()) as Record<string, number>),
  }
  await db
    .update(project)
    .set({ ...papers, readmeSyncedAt: Date.now() })
    .where(eq(project.id, row.id))
  return papers
}

/** The vessel's papers: cached README HTML (empty when the repo has none) plus
    GitHub's bytes-per-language breakdown. */
export const papersFor = async (
  ctx: FleetContext,
  row: {
    id: number
    name: string
    readmeHtml: string | null
    languages: Record<string, number> | null
    readmeSyncedAt: number | null
  },
): Promise<VesselPapers> => {
  /* Only a vessel with no papers at all blocks on GitHub; anything cached is
     served as it stands and missing or stale parts refill behind the response */
  if (row.readmeHtml === null) return syncPapers(ctx, row)
  const stale = row.languages === null || row.readmeSyncedAt === null || Date.now() - row.readmeSyncedAt > STALE_MS
  if (stale) ctx.waitUntil(syncPapers(ctx, row))
  return { readmeHtml: row.readmeHtml, languages: row.languages ?? {} }
}

/* Shared fetching for the pull scripts: failures are loud, downloads stream
   straight to disk and are skipped when the file is already complete. */

import { mkdir, rename, stat, writeFile } from 'node:fs/promises'
import { RAW_DIR } from '../area.ts'

/** Fetches and throws on any status that is not ok, naming the host and path but never the query. */
export const fetchOk = async (url: string | URL, init?: RequestInit) => {
  const response = await fetch(url, init)
  if (!response.ok) {
    const { host, pathname } = new URL(url)
    throw new Error(`${response.status} ${response.statusText} from ${host}${pathname}`)
  }
  return response
}

interface DownloadOptions {
  init?: RequestInit
  /** The size the file should have. A file of that size is left alone. */
  bytes?: number
  /** The content type the answer must have. Map services report errors as XML with status 200. */
  type?: string
}

/** Streams a URL into data/raw/<name>. A file that is already there is kept, unless its size is known to be wrong. */
export const download = async (name: string, url: string | URL, { init, bytes, type }: DownloadOptions = {}) => {
  const target = new URL(name, RAW_DIR)
  await mkdir(new URL('.', target), { recursive: true })
  const existing = await stat(target).catch(() => undefined)
  if (existing && (bytes === undefined || bytes === existing.size)) return existing.size

  const response = await fetchOk(url, init)
  if (!response.body) throw new Error(`Empty response for ${name}`)
  const answered = response.headers.get('content-type') ?? ''
  if (type && !answered.startsWith(type)) {
    throw new Error(`${name}: expected ${type}, got ${answered}: ${(await response.text()).slice(0, 300)}`)
  }
  /* Written beside the target first, so an interrupted run never leaves a half file under the real name */
  const partial = new URL(`${name}.part`, RAW_DIR)
  await writeFile(partial, response.body)
  await rename(partial, target)
  return (await stat(target)).size
}

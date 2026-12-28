/* The newest Maanmittauslaitos laser scan of every map sheet the area touches,
   as untouched LAZ files. The file service is an OGC API Processes job: it
   prepares the files in a few seconds and hands back download links that need
   no key. */

import { open } from 'node:fs/promises'
import { BOUNDS, RAW_DIR } from '../area.ts'
import { download, fetchOk } from './fetch.ts'
import { MML_LICENCE, mmlAuth } from './mml.ts'
import { type Sheet, sheetsCovering } from './sheets.ts'

const SERVICE = 'https://avoin-paikkatieto.maanmittauslaitos.fi/tiedostopalvelu/ogcproc/v1'
const PROCESS = 'laserkeilausaineisto_05_karttalehti'
const POLL_MS = 2000

interface JobStatus {
  status: 'accepted' | 'running' | 'successful' | 'failed' | 'dismissed'
  message?: string
}

interface JobFile {
  path: string
  mapSheetNumber?: string
  length: string
  dateOfScanning?: string
}

const prepareFiles = async (sheets: Sheet[]) => {
  const started = await fetchOk(`${SERVICE}/processes/${PROCESS}/execution`, {
    method: 'POST',
    headers: { ...mmlAuth, 'content-type': 'application/json' },
    body: JSON.stringify({
      id: PROCESS,
      inputs: { mapSheetInput: sheets.map((sheet) => sheet.name), fileFormatInput: 'LAZ', dataSetInput: 'Uusin' },
    }),
  })
  const { jobID } = (await started.json()) as { jobID: string }

  for (;;) {
    const job = (await (await fetchOk(`${SERVICE}/jobs/${jobID}`, { headers: mmlAuth })).json()) as JobStatus
    if (job.status === 'successful') break
    if (job.status !== 'accepted' && job.status !== 'running') {
      throw new Error(`Laser job ${job.status}: ${job.message ?? 'no message'}`)
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS))
  }

  const results = await fetchOk(`${SERVICE}/jobs/${jobID}/results`, { headers: mmlAuth })
  const { results: files = [] } = (await results.json()) as { results?: JobFile[] }
  return files
}

/** The public header block of a LAS or LAZ file: enough to know what the file holds without decoding it. */
const readHeader = async (file: URL) => {
  const handle = await open(file)
  const bytes = Buffer.alloc(375)
  await handle.read(bytes, 0, bytes.length, 0)
  await handle.close()
  if (bytes.toString('latin1', 0, 4) !== 'LASF') throw new Error(`${file.pathname} is not a LAS file`)
  const versionMinor = bytes[25]
  const legacyCount = bytes.readUInt32LE(107)
  return {
    version: `1.${versionMinor}`,
    /* The top two bits only flag compression */
    pointFormat: bytes[104] & 0x3f,
    pointBytes: bytes.readUInt16LE(105),
    points: versionMinor >= 4 && legacyCount === 0 ? Number(bytes.readBigUInt64LE(247)) : legacyCount,
    scale: [bytes.readDoubleLE(131), bytes.readDoubleLE(139), bytes.readDoubleLE(147)],
    bounds: [bytes.readDoubleLE(187), bytes.readDoubleLE(203), bytes.readDoubleLE(179), bytes.readDoubleLE(195)],
    heights: [bytes.readDoubleLE(219), bytes.readDoubleLE(211)],
  }
}

export const pullLaser = async () => {
  const sheets = sheetsCovering(BOUNDS)
  const files = await prepareFiles(sheets)

  const pulled = []
  for (const sheet of sheets) {
    const file = files.find((candidate) => candidate.mapSheetNumber === sheet.name)
    if (!file) throw new Error(`No laser file for sheet ${sheet.name}`)
    const name = `laser/${sheet.name}.laz`
    const bytes = await download(name, file.path, { bytes: Number(file.length) })
    const header = await readHeader(new URL(name, RAW_DIR))

    /* A wrong sheet name would quietly fetch another part of Finland: the file must sit inside its sheet */
    const [minE, minN, maxE, maxN] = header.bounds
    const [sheetMinE, sheetMinN, sheetMaxE, sheetMaxN] = sheet.bounds
    if (minE < sheetMinE - 1 || minN < sheetMinN - 1 || maxE > sheetMaxE + 1 || maxN > sheetMaxN + 1) {
      throw new Error(`${name} covers ${header.bounds.join(', ')}, outside sheet ${sheet.name}`)
    }

    pulled.push({
      file: name,
      bytes,
      sheet: sheet.name,
      sheetBounds: sheet.bounds,
      scanned: file.dateOfScanning ?? null,
      pointsPerSquareMetre: Number((header.points / ((maxE - minE) * (maxN - minN))).toFixed(2)),
      ...header,
    })
  }
  return { source: `${SERVICE}/processes/${PROCESS}`, dataset: 'Uusin', ...MML_LICENCE, files: pulled }
}

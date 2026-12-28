/* The raw data square, in ETRS-TM35FIN metres (EPSG:3067). Its centre is the
   Tammerkoski rapids, 61.4990 N 23.7610 E. Every edge falls on an even metre,
   so the 2 m terrain grid and the 0.25 m photo grid both line up with it. */

/** `[minE, minN, maxE, maxN]` */
export type Bounds = [number, number, number, number]

export const CENTRE = { e: 327_620, n: 6_822_654 }
export const SIDE = 2000

export const BOUNDS: Bounds = [CENTRE.e - SIDE / 2, CENTRE.n - SIDE / 2, CENTRE.e + SIDE / 2, CENTRE.n + SIDE / 2]

/** Where the raw files land. Gitignored: everything here can be pulled again. */
export const RAW_DIR = new URL('../../data/raw/', import.meta.url)

/** Where the built scene lands: served as /scene and committed, so a deploy needs no raw data. */
export const SCENE_DIR = new URL('../../static/scene/', import.meta.url)

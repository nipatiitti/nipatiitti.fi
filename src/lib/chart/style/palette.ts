/* The chart's paint colors, mirrored from the NDS tokens in src/lib/ui/theme.css.
   MapLibre paint cannot read CSS custom properties, so the hex values are
   restated here; theme.css stays the source of truth. */

export const ink = '#1e211c'
export const inkSoft = '#4d554b'
export const inkFaint = '#8a9184'
export const engraving = '#57534a'
export const land = '#f0eddc'
export const water = '#ccd9c7'
export const waterDeep = '#b8cab2'
/* Halfway between water and land: the drying band shoals toward paper */
export const waterDrying = '#dee3d1'
export const inset = '#fbf9ef'
export const sepia = '#e9e2cd'
export const hairline = '#c4bd9a'
export const signal = '#c8442a'
export const markerGold = '#c99a3a'
export const ok = '#4e7a52'

/* Every color the MML taustakartta basemap paints, mapped onto the palette.
   applyNdsRestyle swaps these; restyle.test.ts fails if an upstream re-copy
   of basemap.json introduces a color this table does not cover. */
export const basemapPalette: Record<string, string> = {
  /* background, land, non-urban landuse, road fills */
  '#fbefcc': land,
  /* water fill */
  '#e7f6ff': water,
  /* rivers and streams: engraved ink instead of pale blue */
  'hsl(200, 80%, 85%)': inkSoft,
  /* urban wash and large buildings */
  '#e9e6ea': sepia,
  /* main road casings and small buildings */
  '#000000': ink,
  /* minor roads, tracks, paths */
  '#796e53': engraving,
  /* railway casing, tunnels, ferries */
  '#ccc': inkFaint,
  /* railway fill */
  '#eeeeee': inset,
  /* landuse edge, terrain edge, airport casings */
  '#918a80': hairline,
  '#c8c4c5': hairline,
  /* structures */
  '#918a8c': inkSoft,
  /* airports */
  '#fde9db': sepia,
  'hsl(0,0%,80%)': sepia,
  '#f7f7f3': land,
  '#fffcf4': land,
  /* unpaved cycleways (also hidden structurally: upstream renders them
     only on bridges, leaving green fragments) */
  '#90ca6f': engraving,
  /* road label text */
  'rgba(69, 86, 71, 1)': inkSoft,
}

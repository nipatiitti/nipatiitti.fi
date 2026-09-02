/* International Code of Signals flag geometry, muted to the chart palette.
   Layouts verified against the Wikimedia Commons ICS flag SVG sources and blazons.
   Letters draw in a 60x60 box, numeral pennants in a 108x60 truncated pennant. */

export type FlagColor = 'navy' | 'red' | 'gold' | 'ink' | 'paper'

export type FlagShape =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; color: FlagColor }
  | { kind: 'circle'; cx: number; cy: number; r: number; color: FlagColor }
  | { kind: 'polygon'; points: string; color: FlagColor }
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number; width: number; color: FlagColor }

export type FlagKind = 'square' | 'swallowtail' | 'pennant'

export interface Flag {
  name: string
  kind: FlagKind
  shapes: FlagShape[]
}

const S = 60
const PW = 108
const TAPER = 15

export const flagWidth: Record<FlagKind, number> = { square: S, swallowtail: S, pennant: PW }

/* Shapes are clipped to these outlines, so fills can be plain rects even on tapered pennants */
export const outlinePath: Record<FlagKind, string> = {
  square: `M0,0H${S}V${S}H0Z`,
  swallowtail: `M0,0H${S}L${S * 0.75},${S / 2}L${S},${S}H0Z`,
  pennant: `M0,0L${PW},${TAPER}V${S - TAPER}L0,${S}Z`,
}

const field = (color: FlagColor, w = S): FlagShape => ({ kind: 'rect', x: 0, y: 0, w, h: S, color })

const vstripes = (colors: FlagColor[], w = S): FlagShape[] =>
  colors.map((color, i) => ({ kind: 'rect', x: (i * w) / colors.length, y: 0, w: w / colors.length, h: S, color }))

const hstripes = (colors: FlagColor[], w = S): FlagShape[] =>
  colors.map((color, i) => ({ kind: 'rect', x: 0, y: (i * S) / colors.length, w, h: S / colors.length, color }))

const checker = (n: number, a: FlagColor, b: FlagColor): FlagShape[] => {
  const cell = S / n
  const cells: FlagShape[] = [field(b)]
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      if ((row + col) % 2 === 0) cells.push({ kind: 'rect', x: col * cell, y: row * cell, w: cell, h: cell, color: a })
    }
  }
  return cells
}

const cross = (color: FlagColor, arm: number): FlagShape[] => [
  { kind: 'rect', x: (S - arm) / 2, y: 0, w: arm, h: S, color },
  { kind: 'rect', x: 0, y: (S - arm) / 2, w: S, h: arm, color },
]

const saltire = (color: FlagColor, width: number): FlagShape[] => [
  { kind: 'line', x1: 0, y1: 0, x2: S, y2: S, width, color },
  { kind: 'line', x1: 0, y1: S, x2: S, y2: 0, width, color },
]

const centerSquare = (color: FlagColor, inset: number): FlagShape => ({
  kind: 'rect',
  x: inset,
  y: inset,
  w: S - 2 * inset,
  h: S - 2 * inset,
  color,
})

/* Five gold bands perpendicular to the falling diagonal, gold leading at the top hoist corner */
const yankeeStripes = (): FlagShape[] =>
  Array.from({ length: 5 }, (_, i) => {
    const c = 3 + i * 12
    return { kind: 'line', x1: c - S, y1: c + S, x2: c + S, y2: c - S, width: 8.4, color: 'gold' } as FlagShape
  })

/* Cross of Saint Philip: upright cross with its vertical arm shifted toward the hoist */
const pennantCross = (color: FlagColor): FlagShape[] => [
  { kind: 'rect', x: 22.5, y: 0, w: 15, h: S, color },
  { kind: 'rect', x: 0, y: 22.5, w: PW, h: 15, color },
]

export const flags: Record<string, Flag> = {
  A: { name: 'Alfa', kind: 'swallowtail', shapes: vstripes(['paper', 'navy']) },
  B: { name: 'Bravo', kind: 'swallowtail', shapes: [field('red')] },
  C: { name: 'Charlie', kind: 'square', shapes: hstripes(['navy', 'paper', 'red', 'paper', 'navy']) },
  D: {
    name: 'Delta',
    kind: 'square',
    shapes: [field('gold'), { kind: 'rect', x: 0, y: 12, w: S, h: 36, color: 'navy' }],
  },
  E: { name: 'Echo', kind: 'square', shapes: hstripes(['navy', 'red']) },
  F: {
    name: 'Foxtrot',
    kind: 'square',
    shapes: [field('paper'), { kind: 'polygon', points: '30,0 60,30 30,60 0,30', color: 'red' }],
  },
  G: { name: 'Golf', kind: 'square', shapes: vstripes(['gold', 'navy', 'gold', 'navy', 'gold', 'navy']) },
  H: { name: 'Hotel', kind: 'square', shapes: vstripes(['paper', 'red']) },
  I: {
    name: 'India',
    kind: 'square',
    shapes: [field('gold'), { kind: 'circle', cx: 30, cy: 30, r: 15, color: 'ink' }],
  },
  J: { name: 'Juliett', kind: 'square', shapes: hstripes(['navy', 'paper', 'navy']) },
  K: { name: 'Kilo', kind: 'square', shapes: vstripes(['gold', 'navy']) },
  L: { name: 'Lima', kind: 'square', shapes: checker(2, 'gold', 'ink') },
  M: { name: 'Mike', kind: 'square', shapes: [field('navy'), ...saltire('paper', 10.5)] },
  N: { name: 'November', kind: 'square', shapes: checker(4, 'navy', 'paper') },
  O: {
    name: 'Oscar',
    kind: 'square',
    shapes: [field('red'), { kind: 'polygon', points: '0,0 60,60 0,60', color: 'gold' }],
  },
  P: { name: 'Papa', kind: 'square', shapes: [field('navy'), centerSquare('paper', 20)] },
  Q: { name: 'Quebec', kind: 'square', shapes: [field('gold')] },
  R: { name: 'Romeo', kind: 'square', shapes: [field('red'), ...cross('gold', 12)] },
  S: { name: 'Sierra', kind: 'square', shapes: [field('paper'), centerSquare('navy', 20)] },
  T: { name: 'Tango', kind: 'square', shapes: vstripes(['red', 'paper', 'navy']) },
  U: { name: 'Uniform', kind: 'square', shapes: checker(2, 'red', 'paper') },
  V: { name: 'Victor', kind: 'square', shapes: [field('paper'), ...saltire('red', 10.5)] },
  W: { name: 'Whiskey', kind: 'square', shapes: [field('navy'), centerSquare('paper', 12), centerSquare('red', 24)] },
  X: { name: 'Xray', kind: 'square', shapes: [field('paper'), ...cross('navy', 12)] },
  Y: { name: 'Yankee', kind: 'square', shapes: [field('red'), ...yankeeStripes()] },
  Z: {
    name: 'Zulu',
    kind: 'square',
    shapes: [
      field('gold'),
      { kind: 'polygon', points: '0,0 30,30 0,60', color: 'ink' },
      { kind: 'polygon', points: '0,60 30,30 60,60', color: 'red' },
      { kind: 'polygon', points: '60,60 30,30 60,0', color: 'navy' },
    ],
  },
  '0': {
    name: 'Nadazero',
    kind: 'pennant',
    shapes: [field('gold', PW), { kind: 'rect', x: 36, y: 0, w: 36, h: S, color: 'red' }],
  },
  '1': {
    name: 'Unaone',
    kind: 'pennant',
    shapes: [field('paper', PW), { kind: 'circle', cx: 30, cy: 30, r: 15, color: 'red' }],
  },
  '2': {
    name: 'Bissotwo',
    kind: 'pennant',
    shapes: [field('navy', PW), { kind: 'circle', cx: 30, cy: 30, r: 15, color: 'paper' }],
  },
  '3': { name: 'Terrathree', kind: 'pennant', shapes: vstripes(['red', 'paper', 'navy'], PW) },
  '4': { name: 'Kartefour', kind: 'pennant', shapes: [field('red', PW), ...pennantCross('paper')] },
  '5': { name: 'Pantafive', kind: 'pennant', shapes: vstripes(['gold', 'navy'], PW) },
  '6': { name: 'Soxisix', kind: 'pennant', shapes: hstripes(['ink', 'paper'], PW) },
  '7': { name: 'Setteseven', kind: 'pennant', shapes: hstripes(['gold', 'red'], PW) },
  '8': { name: 'Oktoeight', kind: 'pennant', shapes: [field('paper', PW), ...pennantCross('red')] },
  '9': {
    name: 'Novenine',
    kind: 'pennant',
    shapes: [
      { kind: 'rect', x: 0, y: 0, w: 54, h: 30, color: 'paper' },
      { kind: 'rect', x: 54, y: 0, w: 54, h: 30, color: 'ink' },
      { kind: 'rect', x: 0, y: 30, w: 54, h: 30, color: 'red' },
      { kind: 'rect', x: 54, y: 30, w: 54, h: 30, color: 'gold' },
    ],
  },
}

export const flagFor = (char: string): Flag | undefined => flags[char.toUpperCase()]

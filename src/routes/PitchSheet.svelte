<script lang="ts">
  import { m } from '#lib/paraglide/messages.js'
  import { CONTACT_EMAIL } from '#lib/site.js'

  /* The sheet is drawn in its own units and scaled by CSS. It is a paper map of four panels: every
     other panel slopes down and the rest slope up, so the edges and all that is printed bend at each crease */
  const WIDTH = 720
  const MARGIN = 38
  const DEPTH = 38
  const PANELS = [0, 1, 2, 3]
  const PANEL = WIDTH / PANELS.length
  const INNER = WIDTH - 2 * MARGIN
  /* A panel runs on under the next one, or the map would glow through a hairline at the crease */
  const LAP = 1.5

  const TOP = 54
  const CAP_HEIGHT = 0.57
  const PITCH = 0.95
  const DESCENDER = 0.2
  const BUTTON = { gap: 22, height: 96, inset: 27, label: 68, below: 54 }
  /* How far the veil stays inside the edges of the sheet */
  const TUCK = { x: 10, y: 14 }

  const id = $props.id()

  const lines = $derived([
    { text: m.home_question(), x: MARGIN, anchor: 'start' },
    { text: m.home_offer(), x: WIDTH - MARGIN, anchor: 'end' },
    { text: m.home_invitation(), x: MARGIN, anchor: 'start' },
  ] as const)

  /* The width of the longest line in ems. The server cannot measure text, so it draws with one that leaves room in either language */
  let longest = $state(6.1)
  let measured = $state(false)

  const lineSize = $derived(INNER / longest)
  const firstBaseline = $derived(TOP + CAP_HEIGHT * lineSize)
  const baselines = $derived(lines.map((_, i) => firstBaseline + i * PITCH * lineSize))
  const buttonTop = $derived(firstBaseline + (2 * PITCH + DESCENDER) * lineSize + BUTTON.gap)
  const buttonMiddle = $derived(buttonTop + BUTTON.height / 2)
  const bottom = $derived(buttonTop + BUTTON.height + BUTTON.below)
  const viewBox = $derived(`0 0 ${WIDTH} ${bottom + DEPTH}`)

  /** The outline of the sheet, or of the same shape a little smaller. */
  const outline = (tuckX = 0, tuckY = 0) => {
    const edge = (y: number) =>
      [0, ...PANELS.map((k) => k + 1)].map((crease) => {
        const x = Math.min(WIDTH - tuckX, Math.max(tuckX, crease * PANEL))
        return `${x} ${y + (crease % 2) * DEPTH}`
      })
    return `M${[...edge(tuckY), ...edge(bottom - tuckY).reverse()].join('L')}Z`
  }
  const sheet = $derived(outline())
  const veil = $derived(outline(TUCK.x, TUCK.y))

  /** Slopes what is printed on a panel, and shifts it to meet the panel before it at the crease. */
  const slope = (k: number) =>
    k % 2 ? `matrix(1 ${-DEPTH / PANEL} 0 1 0 ${(k + 1) * DEPTH})` : `matrix(1 ${DEPTH / PANEL} 0 1 0 ${-k * DEPTH})`

  /** Fits the longest line to the sheet once its font is there. */
  const fitTo = (texts: readonly { text: string }[]) => (svg: SVGSVGElement) => {
    let gone = false
    const drawn = [...svg.querySelectorAll<SVGTextElement>('[data-line]')]
    const { fontFamily, fontWeight } = getComputedStyle(drawn[0])
    document.fonts
      .load(`${fontWeight} 1em ${fontFamily}`, texts.map(({ text }) => text).join(''))
      /* Without the font the fallback is measured, and the pitch still fits */
      .catch(() => undefined)
      .then(() => {
        if (gone) return
        const widest = Math.max(...drawn.map((text) => text.getComputedTextLength()))
        if (widest > 0) longest = widest / lineSize
        measured = true
      })
    return () => {
      gone = true
    }
  }

  /* Each layer fades on its own: fading their parent would cut the veil off from the scene behind it */
  const layer = $derived([
    'absolute inset-0 size-full overflow-visible transition-opacity duration-700 motion-reduce:transition-none noscript:opacity-100',
    measured ? 'opacity-100' : 'opacity-0',
  ])
</script>

<h1 class="sr-only">
  {#each lines as { text } (text)}
    <span class="block">{text}</span>
  {/each}
</h1>

<div class="absolute inset-x-page inset-y-0">
  <!-- Only the sheet itself takes the pointer. The scene can be dragged right up to its edge -->
  <a href={`mailto:${CONTACT_EMAIL}`} class="group relative block h-full max-w-sheet outline-none">
    <span class="sr-only">{m.home_hire()}</span>

    <svg {viewBox} preserveAspectRatio="xMinYMax" class={layer} aria-hidden="true">
      <path d={veil} class="fill-veil" />
    </svg>
    <svg {viewBox} preserveAspectRatio="xMinYMax" class={[layer, 'mix-blend-darken']} aria-hidden="true">
      <path d={veil} class="fill-veil-ceiling" />
    </svg>

    <svg {viewBox} preserveAspectRatio="xMinYMax" class={layer} aria-hidden="true" {@attach fitTo(lines)}>
      <defs>
        {#each PANELS as k (k)}
          <clipPath id="{id}-panel-{k}">
            <rect x={k * PANEL} width={PANEL + LAP} height={bottom + DEPTH} />
          </clipPath>
        {/each}

        <!-- White keeps the pink, black cuts it out -->
        <mask id="{id}-print" maskUnits="userSpaceOnUse" x="0" y="0" width={WIDTH} height={bottom + DEPTH}>
          <rect width={WIDTH} height={bottom + DEPTH} fill="white" />
          {#each PANELS as k (k)}
            <g clip-path="url(#{id}-panel-{k})">
              <g
                transform={slope(k)}
                class="font-display font-black tracking-pitch"
                text-rendering="geometricPrecision"
              >
                {#each lines as { text, x, anchor }, i (text)}
                  <text data-line {x} y={baselines[i]} text-anchor={anchor} font-size={lineSize}>{text}</text>
                {/each}
                <rect x={MARGIN} y={buttonTop} width={INNER} height={BUTTON.height} />
                <g fill="white">
                  <text x={MARGIN + BUTTON.inset} y={buttonMiddle + BUTTON.label * 0.27} font-size={BUTTON.label}>
                    {m.home_hire()}
                  </text>
                </g>
                <g transform="translate({WIDTH - MARGIN - BUTTON.inset} {buttonMiddle})">
                  <path
                    d="M-52 0H0M-19-19 0 0-19 19"
                    fill="none"
                    stroke="white"
                    stroke-width="8"
                    class="transition-transform group-hover:translate-x-2 motion-reduce:transition-none"
                  />
                </g>
              </g>
            </g>
          {/each}
        </mask>
      </defs>

      <!-- The focus ring follows the folds: light outside dark, seen on the pink and on the map -->
      <g class="invisible fill-none group-focus-visible:visible">
        <path d={sheet} class="stroke-ink" stroke-width="24" />
        <path d={sheet} class="stroke-page" stroke-width="12" />
      </g>
      <path d={sheet} mask="url(#{id}-print)" class="pointer-events-auto fill-present" />
    </svg>
  </a>
</div>

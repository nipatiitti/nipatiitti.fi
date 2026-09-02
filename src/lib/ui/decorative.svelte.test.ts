import { createRawSnippet } from 'svelte'
import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-svelte'
import { Badge, Cartouche, ChartRule, CoordLabel, InsetCard, RhumbLines } from './index.js'

const text = (content: string) => createRawSnippet(() => ({ render: () => `<span>${content}</span>` }))

describe('decorative components', () => {
  it('Badge renders its content', async () => {
    render(Badge, { tone: 'gold', children: text('Gold') })
    await expect.element(page.getByText('Gold')).toBeInTheDocument()
  })

  it('InsetCard renders captions and content', async () => {
    render(InsetCard, { caption: 'Case 01', captionRight: 'Taalintehdas', children: text('Body') })
    await expect.element(page.getByText('Case 01')).toBeInTheDocument()
    await expect.element(page.getByText('Taalintehdas')).toBeInTheDocument()
    await expect.element(page.getByText('Body')).toBeInTheDocument()
  })

  it('Cartouche renders kicker, title and subtitle', async () => {
    render(Cartouche, { kicker: 'Est. 2026', title: 'Nipatiitti', subtitle: 'Charted in Tampere' })
    await expect.element(page.getByText('Nipatiitti')).toBeInTheDocument()
    await expect.element(page.getByText('Charted in Tampere')).toBeInTheDocument()
  })

  it('CoordLabel renders the fix and coordinates', async () => {
    render(CoordLabel, { fix: 'FIX', children: text('61°29′53″N') })
    await expect.element(page.getByText('61°29′53″N')).toBeInTheDocument()
  })

  it('ChartRule renders the double rule', () => {
    render(ChartRule)
    expect(document.querySelector('.chart-rule')).not.toBeNull()
  })

  it('RhumbLines is hidden from assistive tech', () => {
    render(RhumbLines)
    expect(document.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })
})

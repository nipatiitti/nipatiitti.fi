import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-svelte'
import LanguageBar from './LanguageBar.svelte'

describe('LanguageBar', () => {
  it('lists languages by share with percentages', async () => {
    render(LanguageBar, { languages: { TypeScript: 750, CSS: 200, HTML: 50 } })
    await expect.element(page.getByText('TypeScript 75.0%')).toBeInTheDocument()
    await expect.element(page.getByText('CSS 20.0%')).toBeInTheDocument()
    await expect.element(page.getByText('HTML 5.0%')).toBeInTheDocument()
  })

  it('lumps the long tail into Other', async () => {
    /* A to F fill the six palette slots; G and H (187 of 772 bytes) become Other */
    const languages = Object.fromEntries(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((name, i) => [name, 100 - i]))
    render(LanguageBar, { languages })
    await expect.element(page.getByText('Other 24.2%')).toBeInTheDocument()
  })

  it('renders nothing for a repo without language data', () => {
    render(LanguageBar, { languages: {} })
    expect(document.querySelector('ul')).toBeNull()
  })
})

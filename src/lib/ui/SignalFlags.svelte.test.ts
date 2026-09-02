import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-svelte'
import SignalFlags from './SignalFlags.svelte'

describe('SignalFlags', () => {
  it('exposes the decoded word as an image', async () => {
    render(SignalFlags, { text: 'NIILO' })
    await expect.element(page.getByRole('img', { name: 'NIILO' })).toBeInTheDocument()
  })

  it('is hidden from assistive tech when decorative', async () => {
    const { container } = render(SignalFlags, { text: 'B', decorative: true })
    const wrapper = container.querySelector('[aria-hidden="true"]')
    expect(wrapper).not.toBeNull()
    expect(wrapper?.getAttribute('role')).toBeNull()
    expect(wrapper?.getAttribute('tabindex')).toBeNull()
  })

  it('reveals the decode popup on hover', async () => {
    render(SignalFlags, { text: 'NIILO' })
    await page.getByRole('img', { name: 'NIILO' }).hover()
    await expect.element(page.getByText('November India India Lima Oscar')).toBeVisible()
  })

  it('reveals the decode popup on keyboard focus', async () => {
    render(SignalFlags, { text: 'SOS' })
    await userEvent.tab()
    await expect.element(page.getByText('Sierra Oscar Sierra')).toBeVisible()
  })

  it('skips characters without a flag', async () => {
    const { container } = render(SignalFlags, { text: 'C++' })
    expect(container.querySelectorAll('svg')).toHaveLength(1)
  })

  it('renders numeral pennants', async () => {
    const { container } = render(SignalFlags, { text: '42' })
    expect(container.querySelectorAll('svg')).toHaveLength(2)
  })
})

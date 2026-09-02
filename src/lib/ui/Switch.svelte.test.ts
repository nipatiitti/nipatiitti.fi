import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-svelte'
import Switch from './Switch.svelte'

describe('Switch', () => {
  it('exposes a labelled switch role', async () => {
    render(Switch, { label: 'Running lights' })
    await expect.element(page.getByRole('switch', { name: 'Running lights' })).not.toBeChecked()
  })

  it('toggles when the label is clicked', async () => {
    render(Switch, { label: 'Running lights' })
    await page.getByText('Running lights').click()
    await expect.element(page.getByRole('switch', { name: 'Running lights' })).toBeChecked()
  })
})

import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-svelte'
import Checkbox from './Checkbox.svelte'

describe('Checkbox', () => {
  it('exposes a labelled checkbox', async () => {
    render(Checkbox, { label: 'Urgent' })
    await expect.element(page.getByRole('checkbox', { name: 'Urgent' })).not.toBeChecked()
  })

  it('toggles when the label is clicked', async () => {
    render(Checkbox, { label: 'Urgent' })
    await page.getByText('Urgent').click()
    await expect.element(page.getByRole('checkbox', { name: 'Urgent' })).toBeChecked()
  })

  it('cannot be toggled when disabled', async () => {
    render(Checkbox, { label: 'Locked', disabled: true })
    await expect.element(page.getByRole('checkbox', { name: 'Locked' })).toBeDisabled()
  })
})

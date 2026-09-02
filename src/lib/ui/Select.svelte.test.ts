import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-svelte'
import Select from './Select.svelte'

describe('Select', () => {
  it('associates its label and renders the options', async () => {
    render(Select, { label: 'Vessel class', options: ['Sloop', 'Ketch'] })
    const select = page.getByLabelText('Vessel class')
    await expect.element(select).toBeInTheDocument()
    await expect.element(page.getByRole('option', { name: 'Sloop' })).toBeInTheDocument()
  })

  it('updates its value on selection', async () => {
    render(Select, { label: 'Vessel class', options: ['Sloop', 'Ketch'], value: 'Sloop' })
    const select = page.getByLabelText('Vessel class')
    await select.selectOptions('Ketch')
    await expect.element(select).toHaveValue('Ketch')
  })
})

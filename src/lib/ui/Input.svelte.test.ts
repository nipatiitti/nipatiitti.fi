import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-svelte'
import Input from './Input.svelte'

describe('Input', () => {
  it('associates its label with the input', async () => {
    render(Input, { label: 'Skipper' })
    await expect.element(page.getByLabelText('Skipper')).toBeInTheDocument()
  })

  it('updates its value when typed into', async () => {
    render(Input, { label: 'Skipper' })
    const input = page.getByLabelText('Skipper')
    await input.fill('Niilo')
    await expect.element(input).toHaveValue('Niilo')
  })

  it('shows the hint', async () => {
    render(Input, { hint: 'Full name as logged' })
    await expect.element(page.getByText('Full name as logged')).toBeInTheDocument()
  })
})

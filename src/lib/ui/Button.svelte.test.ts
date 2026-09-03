import { createRawSnippet } from 'svelte'
import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-svelte'
import Button from './Button.svelte'

const text = (content: string) => createRawSnippet(() => ({ render: () => `<span>${content}</span>` }))

describe('Button', () => {
  it('renders a native button with a safe default type', async () => {
    render(Button, { children: text('View work') })
    await expect.element(page.getByRole('button', { name: 'View work' })).toHaveAttribute('type', 'button')
  })

  it('fires onclick', async () => {
    const onclick = vi.fn()
    render(Button, { children: text('Click'), onclick })
    await page.getByRole('button', { name: 'Click' }).click()
    expect(onclick).toHaveBeenCalledOnce()
  })

  it('is disabled when asked', async () => {
    render(Button, { children: text('Held'), disabled: true })
    await expect.element(page.getByRole('button', { name: 'Held' })).toBeDisabled()
  })

  it('renders a link when given an href', async () => {
    render(Button, { children: text('View work'), href: '/fleet' })
    await expect.element(page.getByRole('link', { name: 'View work' })).toHaveAttribute('href', '/fleet')
    expect(document.querySelector('button')).toBeNull()
  })
})

import { createRawSnippet } from 'svelte'
import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-svelte'
import Tag from './Tag.svelte'

const text = (content: string) => createRawSnippet(() => ({ render: () => `<span>${content}</span>` }))

describe('Tag', () => {
  it('renders a plain span when not interactive', async () => {
    render(Tag, { children: text('static') })
    await expect.element(page.getByText('static')).toBeInTheDocument()
    expect(document.querySelector('button')).toBeNull()
  })

  it('renders a button and fires onclick when interactive', async () => {
    const onclick = vi.fn()
    render(Tag, { children: text('filter'), onclick })
    await page.getByRole('button', { name: 'filter' }).click()
    expect(onclick).toHaveBeenCalledOnce()
  })
})

import { describe, expect, it } from 'vitest'
import { isVessel, rewriteReadmeHtml, slugFor } from './github'

describe('isVessel', () => {
  it('keeps original repos and drops forks', () => {
    expect(isVessel({ fork: false })).toBe(true)
    expect(isVessel({ fork: true })).toBe(false)
  })
})

describe('slugFor', () => {
  it('lowercases the repo name', () => {
    expect(slugFor('My-Project')).toBe('my-project')
  })
})

describe('rewriteReadmeHtml', () => {
  it('points relative images at raw.githubusercontent.com', () => {
    expect(rewriteReadmeHtml('<img src="docs/shot.png">', 'boat')).toBe(
      '<img src="https://raw.githubusercontent.com/nipatiitti/boat/HEAD/docs/shot.png">',
    )
  })

  it('points relative links at the repo blob view', () => {
    expect(rewriteReadmeHtml('<a href="./LICENSE">license</a>', 'boat')).toBe(
      '<a href="https://github.com/nipatiitti/boat/blob/HEAD/LICENSE">license</a>',
    )
  })

  it('strips a leading slash before rebasing', () => {
    expect(rewriteReadmeHtml('<img src="/logo.svg">', 'boat')).toBe(
      '<img src="https://raw.githubusercontent.com/nipatiitti/boat/HEAD/logo.svg">',
    )
  })

  it('leaves absolute, anchor, mailto, data and empty urls alone', () => {
    const html = [
      '<a href="https://example.com/x">a</a>',
      '<a href="//cdn.example.com/x">b</a>',
      '<a href="#user-content-usage">c</a>',
      '<a href="mailto:crew@example.com">d</a>',
      '<img src="data:image/png;base64,AAAA">',
      '<a href="">e</a>',
    ].join('')
    expect(rewriteReadmeHtml(html, 'boat')).toBe(html)
  })
})

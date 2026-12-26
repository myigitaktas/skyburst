import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { ArticlePage } from './ArticlePage'
import { EncyclopediaPage } from './EncyclopediaPage'
import { articles } from './articles'
import { figures } from './figures'
import { pictures } from './images'

afterEach(cleanup)

const open = (address: string) =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path="encyclopedia" element={<EncyclopediaPage />} />
        <Route path="encyclopedia/:slug" element={<ArticlePage />} />
      </Routes>
    </MemoryRouter>,
  )

describe('encyclopedia', () => {
  it('lists every article', () => {
    open('/encyclopedia')

    for (const article of articles) {
      expect(screen.getByRole('link', { name: new RegExp(article.title) })).toBeTruthy()
    }
  })

  it('switches between the short and the detailed version', () => {
    open('/encyclopedia/gamma-ray-bursts')
    expect(screen.queryByRole('heading', { name: 'What happens' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Detailed' }))
    expect(screen.getByRole('heading', { name: 'What happens' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Short' }))
    expect(screen.queryByRole('heading', { name: 'What happens' })).toBeNull()
  })

  it.each(articles.map((article) => article.slug))('links every citation in %s to a listed source', (slug) => {
    const { container } = open(`/encyclopedia/${slug}?version=detailed`)

    const listed = [...container.querySelectorAll('.sources li')].map((item) => `#${item.id}`)
    const cited = [...container.querySelectorAll('a.citation')].map((link) => link.getAttribute('href'))
    expect(new Set(cited)).toEqual(new Set(listed))
    expect(listed.length).toBeGreaterThan(0)
  })

  it('has a drawing for every article', () => {
    expect(Object.keys(figures).sort()).toEqual(articles.map((article) => article.slug).sort())
  })

  it('has a credited NASA picture for every article', () => {
    expect(Object.keys(pictures).sort()).toEqual(articles.map((article) => article.slug).sort())
    for (const { credit, page } of Object.values(pictures)) {
      expect(credit).toContain('NASA')
      expect(page).toMatch(/^https:\/\/images\.nasa\.gov\/details\//)
    }
  })

  it('offers a way back from an unknown article', () => {
    const { container } = open('/encyclopedia/unicorns')

    expect(within(container).getByRole('link', { name: 'Back to the encyclopedia' })).toBeTruthy()
  })
})

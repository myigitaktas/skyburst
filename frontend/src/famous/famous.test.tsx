import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { citedKeys } from '../citations/citations'
import { articles } from '../encyclopedia/articles'
import { FamousEventPage } from './FamousEventPage'
import { famousEvents } from './events'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const open = (slug: string) =>
  render(
    <MemoryRouter initialEntries={[`/famous-events/${slug}`]}>
      <Routes>
        <Route path="famous-events/:slug" element={<FamousEventPage />} />
      </Routes>
    </MemoryRouter>,
  )

const currentStep = () => screen.getAllByRole('button').find((button) => button.ariaCurrent === 'step')?.textContent

describe.each(famousEvents.map((event) => [event.slug, event] as const))('%s', (_, event) => {
  it('cites exactly the sources it lists', () => {
    const cited = new Set(citedKeys([...event.steps.map((step) => step.text), event.meaning]))
    expect([...cited].sort()).toEqual(Object.keys(event.sources).sort())
  })

  it('is marked as real and leads to an article', () => {
    expect(event.steps.flatMap((step) => step.events).some((report) => report.simulated)).toBe(false)
    expect(articles.map((article) => article.slug)).toContain(event.article)
  })
})

describe('replay', () => {
  it('shows reports on the map only once their position was known', () => {
    const { container } = open('gw170817')
    expect(container.querySelectorAll('.marker')).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(container.querySelectorAll('.marker').length).toBeGreaterThan(0)
  })

  it('plays to the last step and stops', () => {
    vi.useFakeTimers()
    open('frb-200428')
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))

    for (let step = 0; step < 5; step++) act(() => vi.advanceTimersByTime(9_000))

    expect(currentStep()).toContain('An X-ray burst gives it away')
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
  })
})

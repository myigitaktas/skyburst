import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { NewsPage } from './NewsPage'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const respondWith = (body: unknown, status = 200) =>
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status }))))

it('links every headline to its original', async () => {
  respondWith([
    {
      source: 'ESO',
      title: 'Old star found',
      summary: 'It is very old.',
      link: 'https://example.org/star',
      publishedAt: '2026-12-18T11:00:00Z',
    },
  ])
  render(<NewsPage />)

  const headline = await screen.findByRole('link', { name: 'Old star found' })
  expect(headline.getAttribute('href')).toBe('https://example.org/star')
  expect(screen.getByText('ESO, 18 December 2026')).toBeTruthy()
})

it('says when there is no news and when loading failed', async () => {
  respondWith([])
  render(<NewsPage />)
  expect(await screen.findByText(/No news yet/)).toBeTruthy()

  cleanup()
  respondWith({ detail: 'Database is down' }, 500)
  render(<NewsPage />)
  expect(await screen.findByText('Database is down')).toBeTruthy()
})

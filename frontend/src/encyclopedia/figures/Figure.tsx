import type { ReactNode } from 'react'

interface Props {
  /** Describes the drawing for people who cannot see it. */
  description: string
  caption: string
  children: ReactNode
}

export const FIGURE_WIDTH = 640
export const FIGURE_HEIGHT = 250

/** Frame for the site's own drawings. They show the idea, not measured data, and the caption says so. */
export function Figure({ description, caption, children }: Props) {
  return (
    <figure className="figure">
      <div className="drawing">
        <svg viewBox={`0 0 ${FIGURE_WIDTH} ${FIGURE_HEIGHT}`} role="img" aria-label={description}>
          {children}
        </svg>
      </div>
      <figcaption>{caption} Simplified drawing, not measured data.</figcaption>
    </figure>
  )
}

/** Turns points into an SVG line. */
export const line = (points: [number, number][]): string =>
  points.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('')

/** Evenly spaced numbers from start to end, both included. */
export const range = (start: number, end: number, steps: number): number[] =>
  Array.from({ length: steps + 1 }, (_, index) => start + ((end - start) * index) / steps)

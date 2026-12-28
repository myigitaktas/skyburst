import { useId } from 'react'

/** Coarse enough that rounding never undoes a step. */
const POSITIONS = 400

interface Props {
  label: string
  min: number
  max: number
  value: number
  /** The value in words, also for screen readers. */
  text: string
  onChange: (value: number) => void
}

/** A slider on which every step multiplies the value, for ranges from very small to very large. */
export function LogSlider({ label, min, max, value, text, onChange }: Props) {
  const id = useId()
  const position = Math.round((POSITIONS * Math.log(value / min)) / Math.log(max / min))
  return (
    <div className="slider">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{text}</output>
      <input
        id={id}
        type="range"
        min={0}
        max={POSITIONS}
        value={position}
        aria-valuetext={text}
        onChange={(event) => {
          const chosen = min * (max / min) ** (Number(event.target.value) / POSITIONS)
          onChange(Number(chosen.toPrecision(3)))
        }}
      />
    </div>
  )
}

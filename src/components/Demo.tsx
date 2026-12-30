import { useEffect, useState } from 'react'
import { scaleLinear } from 'd3-scale'

// In the two-token example, the odds of stopping after “Paris” rise from 1:9 to 1:4.
const oddsWithoutPrompt = 1 / 9
const oddsWithPrompt = 1 / 4

export default function Demo() {
  const [beta, change] = useState(2)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const odds = oddsWithPrompt * (oddsWithPrompt / oddsWithoutPrompt) ** beta
  const stop = odds / (1 + odds)
  const outcomes = [
    { label: 'End response', probability: stop },
    { label: 'Generate “is”', probability: 1 - stop },
  ]
  const width = scaleLinear([0, 1], [0, 100])
  return (
    <div className="demo">
      <strong>When does the target favor stopping?</strong>
      <p>
        In this illustrative two-token example, the one-word instruction increases the probability
        of ending the response after “Paris” from 10% to 20%.{' '}
        {ready && 'Adjust the contrast strength to see how the target distribution changes.'}
      </p>
      <label>
        Contrast strength β = {beta.toFixed(2)}
        <input
          type="range"
          disabled={!ready}
          min="0"
          max="4"
          step="0.05"
          value={beta}
          onChange={(e) => change(+e.target.value)}
        />
      </label>
      <div aria-live="polite" aria-atomic="true">
        {outcomes.map(({ label, probability }) => (
          <div className="bar" key={label}>
            <span>{label}</span>
            <i aria-hidden="true" style={{ width: width(probability) + '%' }} />
            <output>{(100 * probability).toFixed(1)}%</output>
          </div>
        ))}
      </div>
    </div>
  )
}

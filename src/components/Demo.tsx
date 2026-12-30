import { useEffect, useState } from 'react'
import { scaleLinear } from 'd3-scale'
export default function Demo() {
  const [beta, change] = useState(2)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const odds = 0.25 * 2.25 ** beta
  const p = odds / (1 + odds)
  const width = scaleLinear([0, 1], [0, 100])
  return (
    <div className="demo">
      <strong>When does the ranking change?</strong>
      <p>
        In this illustrative example, the prompt raises the odds of token <i>a</i> against <i>b</i>{' '}
        from 1:9 to 1:4. {ready && 'Adjust the contrast strength to see which token wins.'}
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
      <div aria-live="polite">
        {[p, 1 - p].map((v, i) => (
          <div className="bar" key={i}>
            {i ? 'b' : 'a'}
            <i style={{ width: width(v) + '%' }} />
            <output>{(100 * v).toFixed(1)}%</output>
          </div>
        ))}
      </div>
    </div>
  )
}

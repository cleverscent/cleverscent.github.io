import { useEffect, useState } from 'react'
import './ContrastExperiment.css'

const maxBeta = 6
const periodWithRule = 0.003
const odds = (probability: number) => probability / (1 - probability)
const percent = (probability: number) =>
  (probability * 100).toFixed(probability < 0.001 || probability > 0.999 ? 2 : 1) + '%'

// With exactly two possible tokens the pairwise odds determine both probabilities.
function probability(withoutRule: number, beta: number) {
  const withOdds = odds(periodWithRule)
  const targetOdds = withOdds * (withOdds / odds(withoutRule)) ** beta
  return targetOdds / (1 + targetOdds)
}

function pathFor(withoutRule: number) {
  return Array.from({ length: 121 }, (_, i) => {
    const x = i / 120
    return (
      (i ? 'L' : 'M') +
      (100 * x).toFixed(3) +
      ' ' +
      (100 * (1 - probability(withoutRule, x * maxBeta))).toFixed(3)
    )
  }).join(' ')
}

function explain(withoutRule: number) {
  const multiplier = odds(periodWithRule) / odds(withoutRule)
  if (multiplier === 1)
    return 'The rule leaves the odds unchanged. The period stays at 0.3% for every value of β.'
  if (multiplier < 1)
    return (
      'The rule reduces the odds of a period by ' +
      percent(1 - multiplier) +
      '. Increasing β favors “and”.'
    )
  const tie = -Math.log(odds(periodWithRule)) / Math.log(multiplier)
  return (
    'The rule multiplies the odds of a period by ' +
    multiplier.toFixed(2) +
    '. The tokens tie at β ≈ ' +
    tie.toFixed(2) +
    (tie > maxBeta ? ', beyond this slider’s range.' : '.')
  )
}

const paths = [0.001, 0.002, 0.003, 0.004].map((value) => ({ value, path: pathFor(value) }))

export default function ContrastExperiment() {
  const [ready, setReady] = useState(false)
  const [scenario, setScenario] = useState(0)
  const [beta, setBeta] = useState(maxBeta)
  useEffect(() => setReady(true), [])

  const { value, path } = paths[scenario]
  const period = probability(value, beta)
  const cursor = (100 * beta) / maxBeta + '%'

  return (
    <figure id="contrast-experiment" aria-label="Two-token thought experiment">
      <div className="experiment-panel">
        <div className="experiment-title">Two-token example</div>
        <fieldset disabled={!ready}>
          <legend>Chance of a period without the rule</legend>
          {paths.map(({ value }, index) => (
            <label key={value}>
              <input
                type="radio"
                name="without-rule"
                checked={index === scenario}
                onChange={() => setScenario(index)}
              />
              {percent(value)}
            </label>
          ))}
        </fieldset>
        <div className="predictions" aria-live="polite" aria-atomic="true">
          <span className="period">
            Period <output>{percent(period)}</output>
          </span>
          <span>
            “and” <output>{percent(1 - period)}</output>
          </span>
        </div>
        <div className="experiment-chart" aria-hidden="true">
          {[100, 50, 0].map((label) => (
            <div key={label} className="grid-line" style={{ top: 100 - label + '%' }}>
              <span>{label}%</span>
            </div>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d={path} vectorEffect="non-scaling-stroke" />
            <path
              d={path}
              vectorEffect="non-scaling-stroke"
              transform="translate(0 100) scale(1 -1)"
            />
          </svg>
          <div className="cursor" style={{ left: cursor }}>
            <i style={{ top: 100 * (1 - period) + '%' }} />
            <i style={{ top: 100 * period + '%' }} />
          </div>
        </div>
        <div className="experiment-axis">
          <input
            disabled={!ready}
            type="range"
            min="0"
            max={maxBeta}
            step="0.1"
            id="contrast-strength"
            value={beta}
            onChange={(e) => setBeta(e.currentTarget.valueAsNumber)}
          />
          <div aria-hidden="true">
            {Array.from({ length: maxBeta + 1 }, (_, i) => (
              <span key={i}>{i}</span>
            ))}
          </div>
        </div>
        <label htmlFor="contrast-strength">Contrast strength β = {beta.toFixed(1)}</label>
      </div>
      <figcaption aria-live="polite">
        {explain(value)} These are hypothetical probabilities.
      </figcaption>
    </figure>
  )
}

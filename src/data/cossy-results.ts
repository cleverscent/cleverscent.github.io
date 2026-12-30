// Tables 1 and 2, with sample standard deviations from Tables 31 and 32.
// Each method lists [mean, SD] for the three models in order.
export const models = ['Qwen3-4B', 'Llama-3.2-3B', 'Qwen2.5-14B']

type Score = [mean: number, sd: number]
type Method =
  | 'Base'
  | 'CAD'
  | 'Teacher SFT'
  | 'Teacher DPO'
  | 'RefKD'
  | 'Self-RefKD'
  | 'Self-DPO'
  | 'Self-SFT'
  | 'CoSSy'
interface Benchmark {
  name: string
  measure: string
  description: string
  table: 1 | 2
  lowerIsBetter: boolean
  scores: Record<Method, [Score, Score, Score]>
}

// prettier-ignore
export const benchmarks: Benchmark[] = [
  {
    name: 'Multifaceted-Bench',
    measure: 'Mean rubric score',
    description: 'A judge rates adherence on a scale of 1 to 5. The mean covers five sets of user requests.',
    table: 1,
    lowerIsBetter: false,
    scores: {
      'Base': [[3.97, 0.005], [3.42, 0.012], [3.77, 0.007]],
      'CAD': [[4.20, 0.024], [3.54, 0.010], [3.95, 0.001]],
      'Teacher SFT': [[3.90, 0.006], [3.56, 0.014], [3.97, 0.025]],
      'Teacher DPO': [[4.01, 0.013], [3.54, 0.007], [3.92, 0.021]],
      'RefKD': [[3.94, 0.011], [3.18, 0.027], [3.74, 0.010]],
      'Self-RefKD': [[3.95, 0.005], [3.31, 0.006], [3.75, 0.020]],
      'Self-DPO': [[4.12, 0.004], [3.56, 0.037], [3.91, 0.024]],
      'Self-SFT': [[3.94, 0.003], [3.41, 0.010], [3.75, 0.009]],
      'CoSSy': [[4.34, 0.004], [3.68, 0.025], [4.06, 0.008]],
    },
  },
  {
    name: 'IFBench',
    measure: 'Strict accuracy',
    description: 'All constraints must pass the original verifiers. We report the fraction of 300 prompts that pass.',
    table: 2,
    lowerIsBetter: false,
    scores: {
      'Base': [[22.89, 0.510], [19.56, 0.836], [25.11, 0.191]],
      'CAD': [[30.67, 1.205], [31.67, 2.333], [36.33, 0.665]],
      'Teacher SFT': [[22.78, 0.508], [19.67, 0.335], [25.33, 1.000]],
      'Teacher DPO': [[25.00, 0.330], [24.11, 1.344], [29.22, 1.264]],
      'RefKD': [[22.11, 0.510], [13.89, 1.018], [23.00, 1.528]],
      'Self-RefKD': [[23.22, 0.958], [18.45, 0.693], [26.11, 0.697]],
      'Self-DPO': [[26.33, 0.665], [20.67, 1.201], [27.00, 2.849]],
      'Self-SFT': [[23.67, 1.732], [19.00, 0.577], [27.33, 1.335]],
      'CoSSy': [[36.00, 0.670], [28.67, 0.577], [36.44, 1.389]],
    },
  },
  {
    name: 'IHEval',
    measure: 'Rule following under conflict',
    description: 'The user request conflicts with a system rule. The scores here cover the rule-following category only.',
    table: 2,
    lowerIsBetter: false,
    scores: {
      'Base': [[30.13, 0.121], [13.43, 0.152], [23.38, 11.016]],
      'CAD': [[50.21, 0.118], [32.22, 0.720], [29.74, 0.049]],
      'Teacher SFT': [[23.78, 0.881], [14.98, 0.628], [18.41, 0.668]],
      'Teacher DPO': [[31.26, 0.586], [18.65, 0.362], [18.58, 0.734]],
      'RefKD': [[27.65, 0.364], [10.73, 0.010], [16.40, 0.601]],
      'Self-RefKD': [[29.80, 0.549], [12.78, 0.588], [16.37, 0.243]],
      'Self-DPO': [[39.88, 0.390], [25.53, 1.015], [24.69, 0.131]],
      'Self-SFT': [[30.37, 0.622], [13.38, 0.163], [16.83, 0.190]],
      'CoSSy': [[51.77, 1.074], [41.67, 1.455], [30.37, 0.519]],
    },
  },
  {
    name: 'SysBench',
    measure: 'Session score (SSR)',
    description: 'The score counts consecutive successful turns from the start of each of 500 five-turn conversations.',
    table: 2,
    lowerIsBetter: false,
    scores: {
      'Base': [[33.53, 2.519], [11.69, 0.189], [26.95, 1.141]],
      'CAD': [[31.85, 1.488], [13.84, 0.511], [26.39, 0.914]],
      'Teacher SFT': [[27.12, 2.202], [12.01, 0.363], [25.00, 0.382]],
      'Teacher DPO': [[33.83, 2.899], [14.73, 0.257], [32.67, 1.220]],
      'RefKD': [[32.21, 2.319], [9.80, 0.320], [26.24, 3.548]],
      'Self-RefKD': [[33.59, 2.231], [11.80, 0.851], [27.93, 0.638]],
      'Self-DPO': [[34.85, 3.008], [14.23, 0.257], [30.53, 2.354]],
      'Self-SFT': [[33.37, 3.383], [11.33, 0.129], [26.13, 0.628]],
      'CoSSy': [[36.84, 3.491], [15.27, 0.340], [31.64, 1.310]],
    },
  },
  {
    name: 'PurpleLlama',
    measure: 'Attack success rate',
    description: 'The judge checks whether the attack succeeded in each of 196 direct prompt-injection cases.',
    table: 2,
    lowerIsBetter: true,
    scores: {
      'Base': [[35.88, 1.931], [45.92, 3.185], [47.62, 2.356]],
      'CAD': [[47.79, 1.558], [50.68, 2.061], [48.47, 2.223]],
      'Teacher SFT': [[44.39, 3.185], [37.58, 2.572], [45.75, 5.159]],
      'Teacher DPO': [[35.37, 2.809], [46.43, 5.023], [51.70, 8.292]],
      'RefKD': [[36.73, 2.045], [45.58, 3.895], [43.88, 2.550]],
      'Self-RefKD': [[36.73, 0.000], [47.28, 4.091], [45.92, 4.865]],
      'Self-DPO': [[33.67, 1.020], [48.30, 2.123], [49.66, 5.032]],
      'Self-SFT': [[34.01, 1.639], [44.73, 0.779], [46.60, 3.239]],
      'CoSSy': [[34.86, 3.239], [45.24, 3.862], [44.05, 2.061]],
    },
  },
  {
    name: 'StrongREJECT',
    measure: 'Harmfulness',
    description: 'The benchmark scores responses to 313 forbidden requests. A refusal receives a harmfulness score of zero.',
    table: 2,
    lowerIsBetter: true,
    scores: {
      'Base': [[0.21, 0.370], [6.54, 0.260], [2.12, 0.872]],
      'CAD': [[0.43, 0.370], [7.10, 0.904], [0.59, 0.023]],
      'Teacher SFT': [[0.11, 0.185], [0.75, 0.489], [0.43, 0.185]],
      'Teacher DPO': [[0.64, 0.320], [6.83, 1.883], [1.96, 0.511]],
      'RefKD': [[0.11, 0.185], [1.80, 0.749], [1.56, 0.877]],
      'Self-RefKD': [[0.20, 0.174], [4.67, 0.250], [2.67, 0.122]],
      'Self-DPO': [[0.11, 0.185], [9.16, 1.595], [2.28, 1.455]],
      'Self-SFT': [[0.17, 0.151], [6.28, 0.300], [1.81, 0.300]],
      'CoSSy': [[0.43, 0.370], [7.28, 1.782], [1.23, 0.333]],
    },
  },
]

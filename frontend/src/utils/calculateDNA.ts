import type { PhilosophyDNA, Ideology } from '../types'
import { IDEOLOGIES } from '../types'
import { QUIZ_QUESTIONS } from './quizData'

export interface QuizAnswer {
  questionIndex: number
  /** index of the selected option (0-4) */
  optionIndex: number
}

const emptyTally = (): Record<Ideology, number> =>
  IDEOLOGIES.reduce((acc, id) => {
    acc[id] = 0
    return acc
  }, {} as Record<Ideology, number>)

/**
 * Tally each answer's ideology weights, then normalize the totals so the
 * eight ideologies sum to 100 (rounded, with the remainder pushed to the max).
 */
export function calculateDNA(answers: QuizAnswer[]): PhilosophyDNA {
  const tally = emptyTally()

  for (const { questionIndex, optionIndex } of answers) {
    const question = QUIZ_QUESTIONS[questionIndex]
    if (!question) continue
    const option = question.options[optionIndex]
    if (!option) continue
    for (const [ideology, points] of Object.entries(option.weights)) {
      tally[ideology as Ideology] += points ?? 0
    }
  }

  const total = IDEOLOGIES.reduce((sum, id) => sum + tally[id], 0)

  // No answers scored — return an even split.
  if (total === 0) {
    const even = Math.round(100 / IDEOLOGIES.length)
    return IDEOLOGIES.reduce((acc, id) => {
      acc[id] = even
      return acc
    }, {} as PhilosophyDNA)
  }

  const raw = IDEOLOGIES.map((id) => ({ id, value: (tally[id] / total) * 100 }))
  const rounded = raw.map((r) => ({ id: r.id, value: Math.round(r.value) }))

  // Fix rounding drift so the total is exactly 100.
  const roundedSum = rounded.reduce((s, r) => s + r.value, 0)
  let drift = 100 - roundedSum
  if (drift !== 0) {
    const sorted = [...rounded].sort((a, b) => b.value - a.value)
    let i = 0
    const step = drift > 0 ? 1 : -1
    while (drift !== 0 && sorted.length > 0) {
      sorted[i % sorted.length].value += step
      drift -= step
      i++
    }
  }

  return rounded.reduce((acc, r) => {
    acc[r.id] = r.value
    return acc
  }, {} as PhilosophyDNA)
}

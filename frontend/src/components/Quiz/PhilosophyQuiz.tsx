import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import QuizQuestion from './QuizQuestion'
import { QUIZ_QUESTIONS } from '../../utils/quizData'
import { usePhilosophyDNA } from '../../hooks/usePhilosophyDNA'
import { useAuth } from '../../hooks/useAuth'
import type { QuizAnswer } from '../../utils/calculateDNA'

export default function PhilosophyQuiz() {
  const navigate = useNavigate()
  const { user, updateProfile } = useAuth()
  const { calculateDNA } = usePhilosophyDNA()

  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitting, setSubmitting] = useState(false)

  const total = QUIZ_QUESTIONS.length
  const q = QUIZ_QUESTIONS[current]
  const selected = answers[current] ?? null
  const progress = ((current + (selected !== null ? 1 : 0)) / total) * 100

  const setAnswer = (value: number) => setAnswers((a) => ({ ...a, [current]: value }))

  const next = () => setCurrent((c) => Math.min(c + 1, total - 1))
  const prev = () => setCurrent((c) => Math.max(c - 1, 0))

  const submit = async () => {
    if (!user) return
    setSubmitting(true)
    const quizAnswers: QuizAnswer[] = Object.entries(answers).map(([questionIndex, optionIndex]) => ({
      questionIndex: Number(questionIndex),
      optionIndex,
    }))
    const dna = calculateDNA(quizAnswers)
    try {
      await updateProfile({ philosophyDNA: dna })
    } catch {
      /* backend may not be provisioned; continue anyway */
    } finally {
      navigate('/')
    }
  }

  const isLast = current === total - 1
  const allAnswered = Object.keys(answers).length === total

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <QuizQuestion
          topic={q.topic}
          question={q.question}
          options={q.options.map((o) => o.label)}
          selected={selected}
          onChange={setAnswer}
          questionNumber={current + 1}
          totalQuestions={total}
        />

        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={prev}
            disabled={current === 0}
            className="rounded px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40"
          >
            Anterior
          </button>

          {!isLast ? (
            <button
              onClick={next}
              disabled={selected === null}
              className="rounded bg-primary px-6 py-2 font-bold text-white hover:bg-purple-800 disabled:opacity-40"
            >
              Siguiente
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={!allAnswered || submitting}
              className="rounded bg-accent px-6 py-2 font-bold text-gray-900 hover:brightness-95 disabled:opacity-40"
            >
              {submitting ? 'Calculando…' : 'Ver mi ADN filosófico'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

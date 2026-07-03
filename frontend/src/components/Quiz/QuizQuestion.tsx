interface Props {
  topic: string
  question: string
  options: string[]
  selected: number | null
  onChange: (value: number) => void
  questionNumber: number
  totalQuestions: number
}

export default function QuizQuestion({
  topic,
  question,
  options,
  selected,
  onChange,
  questionNumber,
  totalQuestions,
}: Props) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          {topic} · Pregunta {questionNumber} de {totalQuestions}
        </p>
        <h3 className="mt-1 font-display text-2xl font-bold text-gray-900">{question}</h3>
      </div>

      <div className="flex flex-col gap-2">
        {options.map((opt, i) => (
          <label
            key={i}
            className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition ${
              selected === i
                ? 'border-primary bg-purple-50 ring-1 ring-primary'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <input
              type="radio"
              name={`q-${questionNumber}`}
              checked={selected === i}
              onChange={() => onChange(i)}
              className="accent-primary"
            />
            <span className="text-gray-800">{opt}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

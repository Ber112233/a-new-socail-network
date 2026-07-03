import PhilosophyQuiz from '../components/Quiz/PhilosophyQuiz'

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto max-w-2xl px-4 text-center">
        <h1 className="font-display text-3xl font-black text-primary">Descubre tu ADN filosófico</h1>
        <p className="mt-2 text-gray-500">Responde 10 preguntas para calibrar tu perfil.</p>
      </div>
      <div className="mt-8 px-4">
        <PhilosophyQuiz />
      </div>
    </div>
  )
}

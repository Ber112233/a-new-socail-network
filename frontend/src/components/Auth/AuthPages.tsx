import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LoginForm from './LoginForm'
import SignupForm from './SignupForm'

interface Props {
  initialMode?: 'login' | 'signup'
}

export default function AuthPages({ initialMode = 'login' }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
  const navigate = useNavigate()

  const onSuccess = () => navigate('/')

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary to-purple-950 px-4">
      <div className="w-full max-w-md">
        <h1 className="mb-6 text-center font-display text-4xl font-black text-white">PHILOSOPHIA</h1>
        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          {mode === 'login' ? (
            <LoginForm onSuccess={onSuccess} onSwitchToSignup={() => setMode('signup')} />
          ) : (
            <SignupForm onSuccess={onSuccess} onSwitchToLogin={() => setMode('login')} />
          )}
        </div>
        <p className="mt-4 text-center text-sm text-purple-200">
          La red social para el pensamiento filosófico.
        </p>
      </div>
    </div>
  )
}

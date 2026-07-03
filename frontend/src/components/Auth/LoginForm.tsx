import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'

interface Props {
  onSuccess: () => void
  onSwitchToSignup?: () => void
}

export default function LoginForm({ onSuccess, onSwitchToSignup }: Props) {
  const { login, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await login(email, password)
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión')
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-bold text-gray-900">Iniciar sesión</h2>

      {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-error">{error}</p>}

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        Email
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        Contraseña
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </label>

      <button
        type="submit"
        disabled={loading}
        className="rounded bg-primary px-6 py-2 font-bold text-white hover:bg-purple-800 disabled:opacity-50"
      >
        {loading ? 'Entrando…' : 'Entrar'}
      </button>

      {onSwitchToSignup && (
        <p className="text-center text-sm text-gray-500">
          ¿No tienes cuenta?{' '}
          <button type="button" onClick={onSwitchToSignup} className="font-semibold text-primary hover:underline">
            Regístrate
          </button>
        </p>
      )}
    </form>
  )
}

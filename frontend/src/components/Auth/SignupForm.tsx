import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'

interface Props {
  onSuccess: () => void
  onSwitchToLogin?: () => void
}

function passwordScore(pw: string): { label: string; pct: number; color: string } {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  const map = [
    { label: 'Muy débil', color: 'bg-error' },
    { label: 'Débil', color: 'bg-warning' },
    { label: 'Aceptable', color: 'bg-yellow-400' },
    { label: 'Buena', color: 'bg-success' },
    { label: 'Fuerte', color: 'bg-success' },
  ]
  return { label: map[score].label, pct: (score / 4) * 100, color: map[score].color }
}

export default function SignupForm({ onSuccess, onSwitchToLogin }: Props) {
  const { signUp, confirmSignUp, login, loading } = useAuth()
  const [step, setStep] = useState<'form' | 'confirm'>('form')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  const strength = passwordScore(password)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password !== confirm) return setError('Las contraseñas no coinciden')
    if (!accepted) return setError('Debes aceptar los términos')
    try {
      const res = await signUp(email, password, username)
      if (res.isSignUpComplete) {
        await login(email, password)
        onSuccess()
      } else {
        setStep('confirm')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar')
    }
  }

  const confirmCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await confirmSignUp(email, code)
      await login(email, password)
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Código inválido')
    }
  }

  if (step === 'confirm') {
    return (
      <form onSubmit={confirmCode} className="flex flex-col gap-4">
        <h2 className="font-display text-2xl font-bold text-gray-900">Confirma tu email</h2>
        <p className="text-sm text-gray-500">Enviamos un código a {email}.</p>
        {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-error">{error}</p>}
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Código de 6 dígitos"
          className="w-full rounded border border-gray-300 px-4 py-2 tracking-widest focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-primary px-6 py-2 font-bold text-white hover:bg-purple-800 disabled:opacity-50"
        >
          Confirmar
        </button>
      </form>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-bold text-gray-900">Crear cuenta</h2>
      {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-error">{error}</p>}

      <input
        type="email"
        required
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
      />
      <input
        type="text"
        required
        placeholder="Nombre de usuario"
        value={username}
        onChange={(e) => setUsername(e.target.value.replace(/\s/g, '').toLowerCase())}
        className="w-full rounded border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
      />
      <div>
        <input
          type="password"
          required
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {password && (
          <div className="mt-1">
            <div className="h-1.5 w-full overflow-hidden rounded bg-gray-200">
              <div className={`h-full ${strength.color}`} style={{ width: `${strength.pct}%` }} />
            </div>
            <span className="text-xs text-gray-500">{strength.label}</span>
          </div>
        )}
      </div>
      <input
        type="password"
        required
        placeholder="Confirmar contraseña"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        className="w-full rounded border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
      />

      <label className="flex items-center gap-2 text-sm text-gray-600">
        <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
        Acepto los términos y la política de privacidad
      </label>

      <button
        type="submit"
        disabled={loading}
        className="rounded bg-primary px-6 py-2 font-bold text-white hover:bg-purple-800 disabled:opacity-50"
      >
        {loading ? 'Creando…' : 'Registrarme'}
      </button>

      {onSwitchToLogin && (
        <p className="text-center text-sm text-gray-500">
          ¿Ya tienes cuenta?{' '}
          <button type="button" onClick={onSwitchToLogin} className="font-semibold text-primary hover:underline">
            Inicia sesión
          </button>
        </p>
      )}
    </form>
  )
}

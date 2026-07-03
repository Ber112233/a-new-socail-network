import { useState } from 'react'

interface Props {
  onSend: (message: string) => void | Promise<void>
  isLoading?: boolean
}

export default function MessageInput({ onSend, isLoading }: Props) {
  const [value, setValue] = useState('')
  const [sending, setSending] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!value.trim() || sending) return
    setSending(true)
    try {
      await onSend(value.trim())
      setValue('')
    } finally {
      setSending(false)
    }
  }

  const disabled = sending || isLoading

  return (
    <form onSubmit={submit} className="flex gap-2 border-t border-gray-200 p-3">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Escribe un mensaje…"
        disabled={disabled}
        className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-white hover:bg-purple-800 disabled:opacity-40"
      >
        Enviar
      </button>
    </form>
  )
}

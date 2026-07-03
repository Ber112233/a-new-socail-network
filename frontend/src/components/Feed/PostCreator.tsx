import { useState } from 'react'
import { usePosts } from '../../hooks/usePosts'
import { useAuthStore } from '../../store/authStore'
import { IDEOLOGIES, IDEOLOGY_LABELS } from '../../types'
import type { Ideology, Post, PostType } from '../../types'

interface Props {
  onCreated: (post: Post) => void
}

const LIMITS: Record<'HOT_TAKE' | 'ESSAY', number> = { HOT_TAKE: 500, ESSAY: 3000 }

export default function PostCreator({ onCreated }: Props) {
  const { createPost } = usePosts()
  const user = useAuthStore((s) => s.user)
  const [type, setType] = useState<'HOT_TAKE' | 'ESSAY'>('HOT_TAKE')
  const [content, setContent] = useState('')
  const [ideologies, setIdeologies] = useState<Ideology[]>([])
  const [concepts, setConcepts] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const limit = LIMITS[type]
  const remaining = limit - content.length

  const toggleIdeology = (id: Ideology) =>
    setIdeologies((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !content.trim() || remaining < 0) return
    setSubmitting(true)
    try {
      const post = await createPost({
        userID: user.id,
        content: content.trim(),
        postType: type as PostType,
        ideologies,
        concepts: concepts
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
      })
      onCreated({ ...post, user })
      setContent('')
      setConcepts('')
      setIdeologies([])
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex gap-2">
        {(['HOT_TAKE', 'ESSAY'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-full px-3 py-1 text-sm font-semibold ${
              type === t ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {t === 'HOT_TAKE' ? '🔥 Hot Take' : '📝 Ensayo'}
          </button>
        ))}
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={type === 'ESSAY' ? 6 : 3}
        placeholder={type === 'HOT_TAKE' ? 'Lanza tu tesis provocadora…' : 'Desarrolla tu argumento…'}
        className="w-full resize-none rounded-lg border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      />
      <div className="mt-1 text-right text-xs">
        <span className={remaining < 0 ? 'text-error' : 'text-gray-400'}>
          {remaining} caracteres
        </span>
      </div>

      <div className="mt-2">
        <p className="mb-1 text-xs font-semibold text-gray-500">Ideologías</p>
        <div className="flex flex-wrap gap-1.5">
          {IDEOLOGIES.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => toggleIdeology(id)}
              className={`rounded-full px-2 py-0.5 text-xs ${
                ideologies.includes(id) ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {IDEOLOGY_LABELS[id]}
            </button>
          ))}
        </div>
      </div>

      <input
        value={concepts}
        onChange={(e) => setConcepts(e.target.value)}
        placeholder="Conceptos (separados por comas): alienación, dasein…"
        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      />

      <div className="mt-3 flex justify-end gap-2">
        <button
          type="submit"
          disabled={submitting || !content.trim() || remaining < 0}
          className="rounded bg-primary px-6 py-2 text-sm font-bold text-white hover:bg-purple-800 disabled:opacity-40"
        >
          {submitting ? 'Publicando…' : 'Publicar'}
        </button>
      </div>
    </form>
  )
}

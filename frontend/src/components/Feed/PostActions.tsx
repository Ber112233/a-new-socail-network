import { useState } from 'react'
import { useReactions } from '../../hooks/useReactions'
import { useAuthStore } from '../../store/authStore'
import type { ReactionType } from '../../types'

const REACTIONS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: 'LIKE', emoji: '❤️', label: 'Me gusta' },
  { type: 'AGREE', emoji: '👍', label: 'De acuerdo' },
  { type: 'INTERESTING', emoji: '🤔', label: 'Interesante' },
  { type: 'BRILLIANT', emoji: '💡', label: 'Brillante' },
  { type: 'DISAGREE', emoji: '⚡', label: 'En desacuerdo' },
]

interface Props {
  postId: string
  initialLikes?: number
  commentsCount?: number
  isOwn?: boolean
  onCommentClick: () => void
  onDelete?: () => void
}

export default function PostActions({
  postId,
  initialLikes = 0,
  commentsCount = 0,
  isOwn,
  onCommentClick,
  onDelete,
}: Props) {
  const { createReaction } = useReactions()
  const user = useAuthStore((s) => s.user)
  const [reacted, setReacted] = useState<ReactionType | null>(null)
  const [count, setCount] = useState(initialLikes)

  const react = async (type: ReactionType) => {
    if (!user || reacted) return
    setReacted(type)
    setCount((c) => c + 1)
    try {
      await createReaction({ userID: user.id, postID: postId, reactionType: type })
    } catch {
      setReacted(null)
      setCount((c) => c - 1)
    }
  }

  const share = () => {
    const url = `${window.location.origin}/?post=${postId}`
    navigator.clipboard?.writeText(url)
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-gray-100 pt-2 text-sm">
      {REACTIONS.map((r) => (
        <button
          key={r.type}
          title={r.label}
          onClick={() => react(r.type)}
          disabled={!!reacted}
          className={`rounded-full px-2 py-1 hover:bg-gray-100 ${
            reacted === r.type ? 'bg-purple-50 ring-1 ring-primary' : ''
          }`}
        >
          <span aria-hidden>{r.emoji}</span>
        </button>
      ))}
      {count > 0 && <span className="ml-1 text-xs text-gray-500">{count}</span>}

      <button onClick={onCommentClick} className="ml-3 rounded-full px-2 py-1 text-gray-600 hover:bg-gray-100">
        💬 {commentsCount > 0 ? commentsCount : ''} Comentar
      </button>
      <button onClick={share} className="rounded-full px-2 py-1 text-gray-600 hover:bg-gray-100" title="Copiar enlace">
        🔗
      </button>
      {isOwn && onDelete && (
        <button onClick={onDelete} className="ml-auto rounded-full px-2 py-1 text-error hover:bg-red-50">
          Eliminar
        </button>
      )}
    </div>
  )
}

import { Link } from 'react-router-dom'
import type { Comment as CommentType } from '../../types'
import { formatRelative } from '../../utils/formatDate'
import { useAuthStore } from '../../store/authStore'

interface Props {
  comment: CommentType
  onReply: (commentId: string) => void
  onDelete: (commentId: string) => void
  depth?: number
}

export default function Comment({ comment, onReply, onDelete, depth = 0 }: Props) {
  const currentUser = useAuthStore((s) => s.user)
  const isOwn = currentUser?.id === comment.userID

  return (
    <div className={depth > 0 ? 'ml-6 border-l border-gray-200 pl-3' : ''}>
      <div className="flex gap-2 py-2">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
          {comment.user?.username?.[0]?.toUpperCase() ?? '?'}
        </span>
        <div className="flex-1">
          <p className="text-sm">
            <Link to={`/profile/${comment.user?.username}`} className="font-semibold text-gray-900 hover:underline">
              {comment.user?.username ?? 'anónimo'}
            </Link>{' '}
            <span className="text-xs text-gray-400">{formatRelative(comment.createdAt)}</span>
          </p>
          <p className="text-sm text-gray-800">{comment.content}</p>
          <div className="mt-1 flex gap-3 text-xs text-gray-500">
            {depth === 0 && (
              <button onClick={() => onReply(comment.id)} className="hover:text-primary">
                Responder
              </button>
            )}
            {isOwn && (
              <button onClick={() => onDelete(comment.id)} className="hover:text-error">
                Eliminar
              </button>
            )}
          </div>
        </div>
      </div>

      {comment.replies?.map((reply) => (
        <Comment key={reply.id} comment={reply} onReply={onReply} onDelete={onDelete} depth={depth + 1} />
      ))}
    </div>
  )
}

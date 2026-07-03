import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Post } from '../../types'
import { formatRelative } from '../../utils/formatDate'
import { useAuthStore } from '../../store/authStore'
import PostActions from './PostActions'
import CommentSection from './CommentSection'

interface Props {
  post: Post
  onDeleted?: (id: string) => void
}

const TYPE_BADGE: Record<string, { label: string; className: string }> = {
  HOT_TAKE: { label: 'Hot Take', className: 'bg-red-100 text-red-700' },
  ESSAY: { label: 'Ensayo', className: 'bg-purple-100 text-purple-700' },
  RESOURCE: { label: 'Recurso', className: 'bg-blue-100 text-blue-700' },
  POLL: { label: 'Encuesta', className: 'bg-green-100 text-green-700' },
  REFERENCE: { label: 'Referencia', className: 'bg-amber-100 text-amber-700' },
}

export default function PostCard({ post, onDeleted }: Props) {
  const currentUser = useAuthStore((s) => s.user)
  const [showComments, setShowComments] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const isOwn = currentUser?.id === post.userID
  const badge = TYPE_BADGE[post.postType] ?? TYPE_BADGE.HOT_TAKE

  const isLong = post.content.length > 400
  const body = !expanded && isLong ? `${post.content.slice(0, 400)}…` : post.content

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-white">
          {post.user?.username?.[0]?.toUpperCase() ?? '?'}
        </span>
        <div>
          <Link to={`/profile/${post.user?.username}`} className="font-semibold text-gray-900 hover:underline">
            {post.user?.username ?? 'anónimo'}
          </Link>
          <p className="text-xs text-gray-400">{formatRelative(post.createdAt)}</p>
        </div>
        <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold ${badge.className}`}>
          {badge.label}
        </span>
      </div>

      <p className="mt-3 whitespace-pre-wrap font-body text-[15px] leading-relaxed text-gray-800">{body}</p>
      {isLong && (
        <button onClick={() => setExpanded((e) => !e)} className="mt-1 text-sm font-medium text-primary hover:underline">
          {expanded ? 'Ver menos' : 'Leer más'}
        </button>
      )}

      {(post.ideologies?.length || post.concepts?.length) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {post.ideologies?.filter(Boolean).map((tag) => (
            <span key={`i-${tag}`} className="rounded-full bg-purple-50 px-2 py-0.5 text-xs text-primary">
              #{tag}
            </span>
          ))}
          {post.concepts?.filter(Boolean).map((tag) => (
            <span key={`c-${tag}`} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
              {tag}
            </span>
          ))}
        </div>
      )}

      <PostActions
        postId={post.id}
        initialLikes={post.likesCount ?? 0}
        commentsCount={post.commentsCount ?? 0}
        isOwn={isOwn}
        onCommentClick={() => setShowComments((s) => !s)}
        onDelete={onDeleted ? () => onDeleted(post.id) : undefined}
      />

      {showComments && <CommentSection postId={post.id} />}
    </article>
  )
}

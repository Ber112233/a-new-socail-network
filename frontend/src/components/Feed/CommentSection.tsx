import { useEffect, useState } from 'react'
import Comment from './Comment'
import { useComments } from '../../hooks/useComments'
import { useAuthStore } from '../../store/authStore'
import type { Comment as CommentType } from '../../types'
import LoadingSpinner from '../Common/LoadingSpinner'

interface Props {
  postId: string
}

export default function CommentSection({ postId }: Props) {
  const { getComments, createComment, deleteComment } = useComments()
  const user = useAuthStore((s) => s.user)
  const [comments, setComments] = useState<CommentType[]>([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  const load = async () => {
    try {
      setComments(await getComments(postId))
    } catch {
      setComments([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !text.trim()) return
    await createComment({
      postID: postId,
      userID: user.id,
      content: text.trim(),
      parentCommentID: replyTo,
    })
    setText('')
    setReplyTo(null)
    await load()
  }

  const remove = async (id: string) => {
    await deleteComment(id)
    await load()
  }

  if (loading) return <LoadingSpinner text="Cargando comentarios…" />

  const visible = showAll ? comments : comments.slice(0, 3)

  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
      <form onSubmit={submit} className="mb-3 flex flex-col gap-2">
        {replyTo && (
          <div className="flex items-center justify-between rounded bg-purple-50 px-2 py-1 text-xs text-primary">
            Respondiendo a un comentario
            <button type="button" onClick={() => setReplyTo(null)} className="font-bold">
              ✕
            </button>
          </div>
        )}
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escribe un comentario…"
            className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="rounded bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-purple-800 disabled:opacity-40"
          >
            Enviar
          </button>
        </div>
      </form>

      {comments.length === 0 ? (
        <p className="text-sm text-gray-400">Sé el primero en comentar.</p>
      ) : (
        <>
          {visible.map((c) => (
            <Comment key={c.id} comment={c} onReply={setReplyTo} onDelete={remove} />
          ))}
          {comments.length > 3 && !showAll && (
            <button onClick={() => setShowAll(true)} className="mt-1 text-sm font-medium text-primary hover:underline">
              Ver los {comments.length} comentarios
            </button>
          )}
        </>
      )}
    </div>
  )
}

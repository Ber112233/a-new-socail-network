import { useCallback, useEffect, useState } from 'react'
import { usePosts } from '../../hooks/usePosts'
import PostCard from './PostCard'
import PostCreator from './PostCreator'
import LoadingSpinner from '../Common/LoadingSpinner'
import type { Post } from '../../types'

export default function Feed() {
  const { getFeed, deletePost } = usePosts()
  const [posts, setPosts] = useState<Post[]>([])
  const [nextToken, setNextToken] = useState<string | null | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    async (token?: string) => {
      try {
        const { items, nextToken: next } = await getFeed(20, token)
        setPosts((prev) => (token ? [...prev, ...items] : items))
        setNextToken(next)
      } catch {
        setError('No se pudo cargar el feed. ¿Está el backend desplegado?')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [getFeed],
  )

  useEffect(() => {
    load()
  }, [load])

  const loadMore = () => {
    if (!nextToken) return
    setLoadingMore(true)
    load(nextToken)
  }

  const onCreated = (post: Post) => setPosts((prev) => [post, ...prev])

  const onDeleted = async (id: string) => {
    await deletePost(id)
    setPosts((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <div className="flex flex-col gap-4">
      <PostCreator onCreated={onCreated} />

      {loading ? (
        <LoadingSpinner text="Cargando feed…" />
      ) : error ? (
        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">{error}</p>
      ) : posts.length === 0 ? (
        <p className="py-10 text-center text-gray-400">Aún no hay publicaciones. ¡Sé el primero!</p>
      ) : (
        <>
          {posts.map((p) => (
            <PostCard key={p.id} post={p} onDeleted={onDeleted} />
          ))}
          {nextToken && (
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="mx-auto rounded-full border border-gray-300 px-6 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
            >
              {loadingMore ? 'Cargando…' : 'Cargar más'}
            </button>
          )}
        </>
      )}
    </div>
  )
}

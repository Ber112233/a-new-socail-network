import { useEffect, useState } from 'react'
import { usePosts } from './usePosts'
import type { Post } from '../types'

/** Debounced (300ms) post search. */
export function useSearch(query: string) {
  const { searchPosts } = usePosts()
  const [results, setResults] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        setResults(await searchPosts(query.trim(), 20))
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [query, searchPosts])

  return { results, loading }
}

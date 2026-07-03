import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { client } from '../../amplify'
import { listConcepts } from '../../graphql/operations'
import LoadingSpinner from '../Common/LoadingSpinner'
import type { Concept } from '../../types'

export default function TrendingConcepts() {
  const navigate = useNavigate()
  const [concepts, setConcepts] = useState<Concept[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const res = (await client.graphql({
          query: listConcepts,
          variables: { limit: 50 },
        })) as { data: { listConcepts: { items: Concept[] } } }
        const items = [...res.data.listConcepts.items].sort((a, b) => (b.postCount ?? 0) - (a.postCount ?? 0))
        setConcepts(items)
      } catch {
        setConcepts([])
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  if (loading) return <LoadingSpinner text="Cargando conceptos…" />
  if (concepts.length === 0)
    return <p className="py-8 text-center text-sm text-gray-400">No hay conceptos en tendencia todavía.</p>

  return (
    <ul className="flex flex-col gap-2">
      {concepts.map((c) => (
        <li
          key={c.id}
          onClick={() => navigate(`/search?q=${encodeURIComponent(c.name)}`)}
          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:border-primary"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-display font-bold text-primary">{c.name}</h4>
            <span className="text-xs text-gray-400">{c.postCount ?? 0} posts</span>
          </div>
          {c.definition && <p className="mt-1 text-sm text-gray-600">{c.definition}</p>}
        </li>
      ))}
    </ul>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { client } from '../../amplify'
import { listPhilosophers } from '../../graphql/operations'
import LoadingSpinner from '../Common/LoadingSpinner'
import type { Philosopher } from '../../types'

export default function PhilosophersHub() {
  const [philosophers, setPhilosophers] = useState<Philosopher[]>([])
  const [loading, setLoading] = useState(true)
  const [ideology, setIdeology] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    ;(async () => {
      try {
        const res = (await client.graphql({
          query: listPhilosophers,
          variables: { limit: 200 },
        })) as { data: { listPhilosophers: { items: Philosopher[] } } }
        setPhilosophers(res.data.listPhilosophers.items)
      } catch {
        setPhilosophers([])
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const ideologies = useMemo(
    () => Array.from(new Set(philosophers.map((p) => p.mainIdeology).filter(Boolean))) as string[],
    [philosophers],
  )

  const filtered = philosophers.filter(
    (p) =>
      (ideology === 'all' || p.mainIdeology === ideology) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  )

  if (loading) return <LoadingSpinner text="Cargando filósofos…" />
  if (philosophers.length === 0)
    return <p className="py-8 text-center text-sm text-gray-400">No hay filósofos cargados todavía.</p>

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre…"
          className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <select
          value={ideology}
          onChange={(e) => setIdeology(e.target.value)}
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="all">Todas las corrientes</option>
          {ideologies.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <a
            key={p.id}
            href={`https://es.wikipedia.org/wiki/${encodeURIComponent(p.name)}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:border-primary"
          >
            <h4 className="font-display font-bold text-gray-900">{p.name}</h4>
            <p className="text-xs text-primary">{p.mainIdeology} · {p.era}</p>
            {p.bio && <p className="mt-1 line-clamp-3 text-sm text-gray-600">{p.bio}</p>}
          </a>
        ))}
      </div>
    </div>
  )
}

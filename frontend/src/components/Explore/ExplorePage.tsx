import { useState } from 'react'
import TrendingConcepts from './TrendingConcepts'
import PhilosophersHub from './PhilosophersHub'
import IdeologiesSpectrum from './IdeologiesSpectrum'

type Tab = 'concepts' | 'philosophers' | 'ideologies'

const TABS: { id: Tab; label: string }[] = [
  { id: 'concepts', label: 'Conceptos en tendencia' },
  { id: 'philosophers', label: 'Filósofos' },
  { id: 'ideologies', label: 'Ideologías' },
]

export default function ExplorePanel() {
  const [tab, setTab] = useState<Tab>('concepts')

  return (
    <div>
      <div className="mb-4 flex gap-1 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t.id ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'concepts' && <TrendingConcepts />}
      {tab === 'philosophers' && <PhilosophersHub />}
      {tab === 'ideologies' && <IdeologiesSpectrum />}
    </div>
  )
}

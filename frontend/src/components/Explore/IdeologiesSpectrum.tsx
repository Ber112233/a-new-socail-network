import { useNavigate } from 'react-router-dom'

const SPECTRUM = [
  { name: 'Comunismo', color: '#B71C1C' },
  { name: 'Socialismo', color: '#E53935' },
  { name: 'Progresismo', color: '#FB8C00' },
  { name: 'Centrismo', color: '#9E9E9E' },
  { name: 'Liberalismo', color: '#1E88E5' },
  { name: 'Conservadurismo', color: '#5E35B1' },
  { name: 'Libertarianismo', color: '#FDD835' },
  { name: 'Anarquismo', color: '#212121' },
]

export default function IdeologiesSpectrum() {
  const navigate = useNavigate()

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h4 className="mb-1 font-display text-lg font-bold text-gray-900">Espectro ideológico</h4>
      <p className="mb-4 text-sm text-gray-500">De la izquierda a la derecha. Haz clic para explorar publicaciones.</p>

      <div className="flex overflow-hidden rounded-full">
        {SPECTRUM.map((s) => (
          <button
            key={s.name}
            onClick={() => navigate(`/search?q=${encodeURIComponent(s.name)}`)}
            className="h-3 flex-1 transition hover:opacity-80"
            style={{ backgroundColor: s.color }}
            title={s.name}
          />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SPECTRUM.map((s) => (
          <button
            key={s.name}
            onClick={() => navigate(`/search?q=${encodeURIComponent(s.name)}`)}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-left text-sm hover:border-primary"
          >
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }} />
            {s.name}
          </button>
        ))}
      </div>
    </div>
  )
}

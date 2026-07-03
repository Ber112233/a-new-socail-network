import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import type { PhilosophyDNA as DNA } from '../../types'
import { IDEOLOGIES, IDEOLOGY_LABELS, IDEOLOGY_COLORS } from '../../types'

ChartJS.register(ArcElement, Tooltip, Legend)

interface Props {
  dna?: DNA | null
}

export default function PhilosophyDNA({ dna }: Props) {
  if (!dna) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-400">
        Aún no has hecho el test de ADN filosófico.
      </div>
    )
  }

  const labels = IDEOLOGIES.map((id) => IDEOLOGY_LABELS[id])
  const values = IDEOLOGIES.map((id) => dna[id] ?? 0)
  const colors = IDEOLOGIES.map((id) => IDEOLOGY_COLORS[id])

  const data = {
    labels,
    datasets: [{ data: values, backgroundColor: colors, borderWidth: 2, borderColor: '#fff' }],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' as const, labels: { boxWidth: 12, font: { size: 11 } } },
      tooltip: {
        callbacks: {
          label: (ctx: { label: string; parsed: number }) => `${ctx.label}: ${ctx.parsed}%`,
        },
      },
    },
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="mb-4 font-display text-lg font-bold text-gray-900">ADN Filosófico</h3>
      <div className="mx-auto max-w-xs">
        <Doughnut data={data} options={options} />
      </div>
    </div>
  )
}

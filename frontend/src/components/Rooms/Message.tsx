import type { RoomMessage } from '../../types'
import { formatRelative } from '../../utils/formatDate'

interface Props {
  message: RoomMessage
  isOwn: boolean
}

export default function Message({ message, isOwn }: Props) {
  return (
    <div className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
        {message.username?.[0]?.toUpperCase() ?? '?'}
      </span>
      <div className={`max-w-[75%] ${isOwn ? 'text-right' : ''}`}>
        <p className="text-xs text-gray-400">
          {message.username ?? 'anónimo'} · {formatRelative(message.createdAt)}
        </p>
        <div
          className={`mt-0.5 inline-block rounded-2xl px-3 py-2 text-sm ${
            isOwn ? 'bg-primary text-white' : 'bg-gray-100 text-gray-800'
          }`}
        >
          {message.content}
        </div>
      </div>
    </div>
  )
}

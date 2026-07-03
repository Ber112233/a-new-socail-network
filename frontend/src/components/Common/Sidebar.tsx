import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

const links = [
  { to: '/', label: 'Inicio', icon: '🏛️' },
  { to: '/explore', label: 'Explorar', icon: '🧭' },
  { to: '/rooms', label: 'Salas', icon: '💬' },
]

export default function Sidebar() {
  const { pathname } = useLocation()
  const user = useAuthStore((s) => s.user)

  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  return (
    <nav className="flex gap-1 sm:flex-col sm:gap-2">
      {links.map((l) => (
        <Link
          key={l.to}
          to={l.to}
          className={`flex flex-1 items-center justify-center gap-3 rounded-lg px-4 py-2 text-sm font-medium sm:flex-none sm:justify-start ${
            isActive(l.to) ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          <span aria-hidden>{l.icon}</span>
          <span className="hidden sm:inline">{l.label}</span>
        </Link>
      ))}
      <Link
        to={`/profile/${user?.username ?? ''}`}
        className={`flex flex-1 items-center justify-center gap-3 rounded-lg px-4 py-2 text-sm font-medium sm:flex-none sm:justify-start ${
          pathname.startsWith('/profile') ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100'
        }`}
      >
        <span aria-hidden>👤</span>
        <span className="hidden sm:inline">Perfil</span>
      </Link>
    </nav>
  )
}

import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import LoadingSpinner from './LoadingSpinner'

interface Props {
  children: React.ReactNode
}

export default function ProtectedRoute({ children }: Props) {
  const { user, initialized } = useAuthStore()

  if (!initialized) {
    return <LoadingSpinner fullscreen text="Loading…" />
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

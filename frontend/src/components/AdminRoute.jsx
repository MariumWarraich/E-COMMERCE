import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user || !['admin', 'superadmin'].includes(user.role)) return <Navigate to="/" replace />
  return children
}

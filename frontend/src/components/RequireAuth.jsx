import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/auth.js'

function RequireAuth() {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

export default RequireAuth

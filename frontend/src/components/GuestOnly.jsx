import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/auth.js'

function GuestOnly() {
  const { user } = useAuth()

  if (user) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}

export default GuestOnly

import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/auth.js'
import SlowHint from './SlowHint.jsx'

function GuestOnly() {
  const { user, checking } = useAuth()

  if (checking) {
    return (
      <p className="page-loading" role="status">
        불러오는 중…
        <SlowHint />
      </p>
    )
  }
  if (user) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}

export default GuestOnly

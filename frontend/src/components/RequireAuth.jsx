import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/auth.js'
import TodosProvider from '../context/TodosProvider.jsx'
import ErrorToast from './ErrorToast.jsx'
import SlowHint from './SlowHint.jsx'

function RequireAuth() {
  const { user, checking } = useAuth()

  if (checking) {
    return (
      <p className="page-loading" role="status">
        불러오는 중…
        <SlowHint />
      </p>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return (
    <TodosProvider key={user.id}>
      <Outlet />
      <ErrorToast />
    </TodosProvider>
  )
}

export default RequireAuth

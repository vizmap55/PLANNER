import { useAuth } from '../context/auth.js'

function LogoutButton() {
  const { logout } = useAuth()

  return (
    <button type="button" onClick={logout}>
      로그아웃
    </button>
  )
}

export default LogoutButton

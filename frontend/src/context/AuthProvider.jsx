import { useCallback, useEffect, useState } from 'react'
import { AuthContext } from './auth.js'
import { apiRequest } from '../utils/api.js'

const TOKEN_KEY = 'planner-token'

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(() => localStorage.getItem(TOKEN_KEY) !== null)
  const [notice, setNotice] = useState(null)

  const signOut = useCallback((message) => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
    setNotice(message)
  }, [])

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY)
    if (!savedToken) return

    let ignore = false
    apiRequest('/api/auth/me', { token: savedToken })
      .then((me) => {
        if (!ignore) setUser(me)
      })
      .catch((error) => {
        if (ignore) return
        if (error.status === 401) {
          signOut('로그인이 만료되었습니다. 다시 로그인해 주세요.')
        } else {
          setNotice(error.message)
        }
      })
      .finally(() => {
        if (!ignore) setChecking(false)
      })

    return () => {
      ignore = true
    }
  }, [signOut])

  async function login(email, password) {
    try {
      const { access_token } = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      const me = await apiRequest('/api/auth/me', { token: access_token })
      localStorage.setItem(TOKEN_KEY, access_token)
      setToken(access_token)
      setUser(me)
      setNotice(null)
      return null
    } catch (error) {
      return error.message
    }
  }

  async function signup(email, password) {
    try {
      await apiRequest('/api/auth/signup', { method: 'POST', body: { email, password } })
      return null
    } catch (error) {
      return error.message
    }
  }

  function logout() {
    signOut(null)
  }

  const request = useCallback(
    async (path, options) => {
      try {
        return await apiRequest(path, { ...options, token })
      } catch (error) {
        if (error.status === 401) {
          signOut('로그인이 만료되었습니다. 다시 로그인해 주세요.')
        }
        throw error
      }
    },
    [token, signOut],
  )

  return (
    <AuthContext value={{ user, checking, notice, login, signup, logout, request }}>
      {children}
    </AuthContext>
  )
}

export default AuthProvider

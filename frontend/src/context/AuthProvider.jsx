import { useState } from 'react'
import { AuthContext } from './auth.js'
import { MOCK_USER } from '../data/mockUser.js'

const STORAGE_KEY = 'planner-user'

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => localStorage.getItem(STORAGE_KEY))
  const [accounts, setAccounts] = useState([MOCK_USER])

  function login(email, password) {
    const found = accounts.find((account) => account.email === email && account.password === password)
    if (!found) {
      return '이메일 또는 비밀번호가 올바르지 않습니다'
    }
    localStorage.setItem(STORAGE_KEY, email)
    setUser(email)
    return null
  }

  function signup(email, password) {
    if (accounts.some((account) => account.email === email)) {
      return '이미 가입된 이메일입니다'
    }
    setAccounts((prev) => [...prev, { email, password }])
    return null
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return <AuthContext value={{ user, login, signup, logout }}>{children}</AuthContext>
}

export default AuthProvider

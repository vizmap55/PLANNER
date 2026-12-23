import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/auth.js'
import { isValidEmail } from '../utils/validation.js'
import './AuthPage.css'

function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const location = useLocation()
  const fromSignup = location.state

  const [email, setEmail] = useState(fromSignup?.email ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    if (email === '' || password === '') {
      setError('이메일과 비밀번호를 입력해 주세요')
      return
    }
    if (!isValidEmail(email)) {
      setError('올바른 이메일 형식이 아닙니다')
      return
    }

    const loginError = login(email, password)
    if (loginError) {
      setError(loginError)
      return
    }

    navigate('/')
  }

  return (
    <main className="auth-page">
      <p className="auth-brand">
        <span className="highlight">PLANNER</span>
      </p>

      <section className="card auth-card">
        <h1>로그인</h1>

        {fromSignup?.notice && (
          <p className="notice" role="status">
            {fromSignup.notice}
          </p>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="login-email">이메일</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">비밀번호</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p className="error-box" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary auth-submit">
            로그인
          </button>
        </form>

        <p className="auth-switch">
          계정이 없나요? <Link to="/signup">회원가입 →</Link>
        </p>
      </section>

      <p className="auth-hint text-soft">연습용 계정: a@test.com / password123</p>
    </main>
  )
}

export default LoginPage

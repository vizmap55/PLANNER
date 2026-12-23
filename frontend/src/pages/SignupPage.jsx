import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/auth.js'
import { isValidEmail } from '../utils/validation.js'
import SlowHint from '../components/SlowHint.jsx'
import './AuthPage.css'

function SignupPage() {
  const navigate = useNavigate()
  const { signup } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (email === '' || password === '' || passwordConfirm === '') {
      setError('모든 칸을 입력해 주세요')
      return
    }
    if (!isValidEmail(email)) {
      setError('올바른 이메일 형식이 아닙니다')
      return
    }
    if (password.length < 8) {
      setError('비밀번호는 8자 이상이어야 합니다')
      return
    }
    if (password !== passwordConfirm) {
      setError('비밀번호가 일치하지 않습니다')
      return
    }

    setSubmitting(true)
    setError('')
    const signupError = await signup(email, password)
    setSubmitting(false)
    if (signupError) {
      setError(signupError)
      return
    }

    navigate('/login', {
      state: { email, notice: '가입이 완료되었습니다. 로그인해 주세요.' },
    })
  }

  return (
    <main className="auth-page">
      <p className="auth-brand">
        <span className="highlight">PLANNER</span>
      </p>

      <section className="card auth-card">
        <h1>회원가입</h1>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="signup-email">이메일</label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="signup-password">비밀번호 (8자 이상)</label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="signup-password-confirm">비밀번호 확인</label>
            <input
              id="signup-password-confirm"
              type="password"
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
              autoComplete="new-password"
            />
          </div>

          {error && (
            <p className="error-box" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary auth-submit" disabled={submitting}>
            {submitting ? '가입하는 중…' : '가입하기'}
          </button>
          {submitting && <SlowHint />}
        </form>

        <p className="auth-switch">
          이미 계정이 있나요? <Link to="/login">로그인 →</Link>
        </p>
      </section>
    </main>
  )
}

export default SignupPage

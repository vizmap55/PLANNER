import { useTodos } from '../context/todos.js'
import './ErrorToast.css'

function ErrorToast() {
  const { error, clearError } = useTodos()

  if (!error) return null

  return (
    <div className="error-toast" role="alert">
      <p className="error-toast-message">{error}</p>
      <button type="button" className="btn-small" onClick={clearError}>
        닫기
      </button>
    </div>
  )
}

export default ErrorToast

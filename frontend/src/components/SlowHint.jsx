import { useEffect, useState } from 'react'

const DELAY_MS = 3000

function SlowHint() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return <span className="slow-hint">서버가 잠들어 있었다면 깨어나는 데 1분쯤 걸릴 수 있어요.</span>
}

export default SlowHint

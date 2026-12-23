import { useEffect, useId, useRef } from 'react'
import './Modal.css'

function Modal({ title, onClose, closeOnBackdrop = true, children }) {
  const dialogRef = useRef(null)
  const pressedOnBackdrop = useRef(false)
  const restoreFocusTo = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (restoreFocusTo.current === null) restoreFocusTo.current = document.activeElement
    if (!dialog.open) dialog.showModal()

    return () => {
      const target = restoreFocusTo.current
      if (target instanceof HTMLElement && target.isConnected) target.focus()
    }
  }, [])

  function handleMouseDown(event) {
    pressedOnBackdrop.current = event.target === dialogRef.current
  }

  function handleClick(event) {
    const releasedOnBackdrop = event.target === dialogRef.current
    if (closeOnBackdrop && pressedOnBackdrop.current && releasedOnBackdrop) {
      onClose()
    }
  }

  function handleCancel(event) {
    event.preventDefault()
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby={titleId}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      onCancel={handleCancel}
    >
      <div className="modal-box">
        <header className="modal-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

export default Modal

import { useEffect, useRef } from 'react'

// 確認視窗：需要時才放進畫面，按取消或 Esc 會呼叫 onCancel
export default function ConfirmDialog({ message, confirmLabel, onConfirm, onCancel }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-label={message}
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
    >
      <p>{message}</p>
      <div className="dialog-actions">
        <button type="button" className="button" onClick={onCancel}>
          取消
        </button>
        <button type="button" className="button button-primary" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}

import { useEffect, useRef } from 'react'

// 彈出視窗：需要時才放進畫面。按 Esc 會呼叫 onClose；closeOnOutside 時點視窗外側也會
export default function Modal({ label, onClose, closeOnOutside = false, children }) {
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
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (closeOnOutside && e.target === ref.current) onClose()
      }}
    >
      <div className="dialog-body">{children}</div>
    </dialog>
  )
}

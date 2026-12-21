import { useEffect, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import NameForm from './NameForm.jsx'

// 齒輪選單的「修改名稱」
export default function NameDialog({ onClose }) {
  const { userData, saveName } = useAuth()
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
      aria-label="修改名稱"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <p>修改名稱</p>
      <NameForm
        initialName={userData.displayName}
        onCancel={onClose}
        onSave={(name) => {
          saveName(name)
          onClose()
        }}
      />
    </dialog>
  )
}

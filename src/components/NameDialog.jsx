import { useAuth } from '../contexts/AuthContext.jsx'
import Modal from './Modal.jsx'
import NameForm from './NameForm.jsx'

// 齒輪選單的「修改名稱」
export default function NameDialog({ onClose }) {
  const { userData, saveName } = useAuth()
  return (
    <Modal label="修改名稱" onClose={onClose}>
      <p>修改名稱</p>
      <NameForm
        initialName={userData.displayName}
        onCancel={onClose}
        onSave={(name) => {
          saveName(name)
          onClose()
        }}
      />
    </Modal>
  )
}

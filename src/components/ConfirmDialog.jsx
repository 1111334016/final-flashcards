import Modal from './Modal.jsx'

export default function ConfirmDialog({ message, confirmLabel, onConfirm, onCancel }) {
  return (
    <Modal label={message} onClose={onCancel}>
      <p>{message}</p>
      <div className="dialog-actions">
        <button type="button" className="button" onClick={onCancel}>
          取消
        </button>
        <button type="button" className="button button-primary" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

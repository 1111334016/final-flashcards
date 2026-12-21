import { useState } from 'react'

const MAX_LENGTH = 20

// 名稱規則：去除前後空白後 1～20 字，可以和別人重複
export default function NameForm({ initialName = '', onSave, onCancel }) {
  const [name, setName] = useState(initialName)
  const trimmed = name.trim()
  const length = [...trimmed].length
  const valid = length >= 1 && length <= MAX_LENGTH

  const onSubmit = (e) => {
    e.preventDefault()
    if (valid) onSave(trimmed)
  }

  return (
    <form className="name-form" onSubmit={onSubmit}>
      <input
        type="text"
        className="text-input"
        aria-label="名稱"
        placeholder="輸入名稱（1～20 字）"
        autoComplete="off"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      {length > MAX_LENGTH && <p className="form-error">名稱最多 {MAX_LENGTH} 字</p>}
      <div className="dialog-actions">
        {onCancel && (
          <button type="button" className="button" onClick={onCancel}>
            取消
          </button>
        )}
        <button type="submit" className="button button-primary" disabled={!valid}>
          確認
        </button>
      </div>
    </form>
  )
}

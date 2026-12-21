import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import { useTheme } from '../contexts/ThemeContext.jsx'
import NameDialog from './NameDialog.jsx'

const THEME_OPTIONS = [
  { value: 'system', label: '跟隨系統' },
  { value: 'light', label: '淺色' },
  { value: 'dark', label: '深色' },
]

export default function SettingsMenu() {
  const { theme, setTheme } = useTheme()
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)

  // 點選單外面或按 Esc 就關閉
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (!rootRef.current.contains(e.target)) setOpen(false)
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="settings" ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        className="icon-button"
        aria-label="設定"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <g fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="6" strokeWidth="2" />
            <circle cx="12" cy="12" r="2.2" strokeWidth="1.6" />
            <path
              d="M12 2.5V6M12 18v3.5M2.5 12H6M18 12h3.5M5.3 5.3l2.4 2.4M16.3 16.3l2.4 2.4M18.7 5.3l-2.4 2.4M7.7 16.3l-2.4 2.4"
              strokeWidth="3"
            />
          </g>
        </svg>
      </button>
      {open && (
        <div className="settings-menu">
          <button
            type="button"
            className="settings-option settings-action"
            onClick={() => {
              setOpen(false)
              setRenaming(true)
            }}
          >
            修改名稱
          </button>
          <fieldset>
            <legend>外觀</legend>
            {THEME_OPTIONS.map((option) => (
              <label key={option.value} className="settings-option">
                <input
                  type="radio"
                  name="theme"
                  value={option.value}
                  checked={theme === option.value}
                  onChange={() => setTheme(option.value)}
                />
                {option.label}
              </label>
            ))}
          </fieldset>
          <button type="button" className="settings-option settings-action" onClick={logout}>
            登出
          </button>
        </div>
      )}
      {renaming && <NameDialog onClose={() => setRenaming(false)} />}
    </div>
  )
}

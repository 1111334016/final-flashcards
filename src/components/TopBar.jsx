import SettingsMenu from './SettingsMenu.jsx'

// onBack：有上一層時傳入，會顯示返回按鈕
// actions：放在齒輪左邊的內容（例如星星）
export default function TopBar({ title, onBack, actions }) {
  return (
    <header className="top-bar">
      {onBack && (
        <button type="button" className="icon-button" onClick={onBack} aria-label="返回">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      <h1 className="top-bar-title">{title}</h1>
      {actions}
      <SettingsMenu />
    </header>
  )
}

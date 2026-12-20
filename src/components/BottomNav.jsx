import { NavLink } from 'react-router-dom'

const TABS = [
  { to: '/browse', label: '閱覽' },
  { to: '/quiz', label: '測驗' },
  { to: '/party', label: '匿名派對' },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="主要功能">
      <div className="bottom-nav-inner">
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to} className="bottom-nav-tab">
            {tab.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

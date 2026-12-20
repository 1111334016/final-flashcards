import { createContext, useContext, useLayoutEffect, useState } from 'react'

const STORAGE_KEY = 'theme'
const CHOICES = ['system', 'light', 'dark']
const ThemeContext = createContext(null)

function readSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return CHOICES.includes(saved) ? saved : 'system'
  } catch {
    return 'system'
  }
}

export function ThemeProvider({ children }) {
  // theme 是使用者的選擇：'system' | 'light' | 'dark'
  const [theme, setThemeState] = useState(readSavedTheme)

  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    }
    apply()
    // 選「跟隨系統」時，系統切換會即時跟著變
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  const setTheme = (next) => {
    setThemeState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // 無法存取 localStorage 時（例如無痕模式），只在這次瀏覽有效
    }
  }

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)

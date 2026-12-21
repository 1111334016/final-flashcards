import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

// 記住每一頁的捲動位置：返回時還原，進入新頁面時回到最上方
export function useScrollRestoration() {
  const { key, pathname, search } = useLocation()

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual'
    const storageKey = `scroll:${key}:${pathname}${search}`
    try {
      window.scrollTo(0, Number(sessionStorage.getItem(storageKey)) || 0)
    } catch {
      window.scrollTo(0, 0)
    }
    const save = () => {
      try {
        sessionStorage.setItem(storageKey, window.scrollY)
      } catch {
        // 無法存取 sessionStorage 時，不記錄捲動位置
      }
    }
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [key, pathname, search])
}

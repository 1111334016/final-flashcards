import { useEffect, useState } from 'react'

const MIN_KEYBOARD_HEIGHT = 120 // 差距小於這個高度時，只是瀏覽器的網址列在伸縮

// 手機鍵盤打開時，回傳鍵盤上方看得到的範圍 { top, height }；沒有鍵盤時是 null
// iPhone 的鍵盤會蓋在網頁上面，網頁高度不會變，要用 visualViewport 才知道
export function useKeyboardArea() {
  const [area, setArea] = useState(null)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    let wasOpen = false

    const update = () => {
      const { height, offsetTop, scale } = viewport
      // 使用者用兩指放大時也會變小，不算鍵盤
      const open = scale < 1.05 && document.documentElement.clientHeight - height > MIN_KEYBOARD_HEIGHT
      // 打開或關閉的瞬間，把 Safari 自動推動的頁面拉回原位
      if (open !== wasOpen) window.scrollTo(0, 0)
      wasOpen = open
      setArea((prev) => {
        if (!open) return null
        return prev?.top === offsetTop && prev.height === height ? prev : { top: offsetTop, height }
      })
    }

    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [])

  return area
}

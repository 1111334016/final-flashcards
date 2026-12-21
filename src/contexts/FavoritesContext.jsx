import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// 階段 4 會把儲存位置換成 Firestore，對外的函式維持不變
const STORAGE_KEY = 'favorites'
const FIELDS = {
  phrase: 'favPhrases',
  example: 'favExamples',
  question: 'favQuestions',
}

const FavoritesContext = createContext(null)

function readSaved() {
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    // 讀不到或格式錯誤時，當作沒有收藏
  }
  return Object.fromEntries(
    Object.values(FIELDS).map((field) => [field, Array.isArray(saved?.[field]) ? saved[field] : []]),
  )
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(readSaved)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
    } catch {
      // 無法存取 localStorage 時（例如無痕模式），只在這次瀏覽有效
    }
  }, [favorites])

  // type：'phrase' | 'example' | 'question'
  const isFav = useCallback((type, id) => favorites[FIELDS[type]].includes(id), [favorites])

  const setManyFav = useCallback((type, ids, on) => {
    const field = FIELDS[type]
    setFavorites((prev) => {
      const others = prev[field].filter((id) => !ids.includes(id))
      return { ...prev, [field]: on ? [...others, ...ids] : others }
    })
  }, [])

  const toggleFav = useCallback(
    (type, id) => setManyFav(type, [id], !isFav(type, id)),
    [isFav, setManyFav],
  )

  const value = useMemo(() => ({ isFav, toggleFav, setManyFav }), [isFav, toggleFav, setManyFav])
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export const useFavorites = () => useContext(FavoritesContext)

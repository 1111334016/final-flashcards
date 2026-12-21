import { createContext, useContext } from 'react'
import { arrayRemove, arrayUnion } from 'firebase/firestore'
import { useAuth } from './AuthContext.jsx'

// 收藏存在 Firestore 的 users/{uid}，換裝置登入同一個帳號也看得到
const FIELDS = {
  phrase: 'favPhrases',
  example: 'favExamples',
  question: 'favQuestions',
}

const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const { userData, updateUser } = useAuth()

  // type：'phrase' | 'example' | 'question'
  const isFav = (type, id) => userData?.[FIELDS[type]]?.includes(id) ?? false

  // 畫面會立刻更新（Firestore 先套用在本機，再送到伺服器）
  const setManyFav = (type, ids, on) =>
    updateUser({ [FIELDS[type]]: on ? arrayUnion(...ids) : arrayRemove(...ids) })

  const toggleFav = (type, id) => setManyFav(type, [id], !isFav(type, id))

  return (
    <FavoritesContext.Provider value={{ isFav, toggleFav, setManyFav }}>{children}</FavoritesContext.Provider>
  )
}

export const useFavorites = () => useContext(FavoritesContext)

import { createContext, useContext, useEffect, useState } from 'react'
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // undefined：還在確認登入狀態；null：未登入
  const [user, setUser] = useState(undefined)
  // users/{uid} 的內容。整個網站只監聽這一次，收藏也從這裡讀
  const [profile, setProfile] = useState(null)

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  const uid = user?.uid
  useEffect(() => {
    if (!uid) return
    return onSnapshot(
      doc(db, 'users', uid),
      // 需要知道資料是不是來自伺服器，才能確定「真的沒有資料」
      { includeMetadataChanges: true },
      (snapshot) => {
        if (!snapshot.exists() && snapshot.metadata.fromCache) return
        setProfile({ uid, data: snapshot.data() ?? null })
      },
      (error) => {
        console.error(error)
        setProfile({ uid, error })
      },
    )
  }, [uid])

  // 換帳號時，忽略上一個帳號的資料
  const current = profile?.uid === uid ? profile : null

  const login = () => signInWithPopup(auth, new GoogleAuthProvider())
  const logout = () => signOut(auth)

  // 不等伺服器回應，監聽會立刻收到本機的變更
  const updateUser = (changes) => setDoc(doc(db, 'users', uid), changes, { merge: true }).catch(console.error)

  const saveName = (displayName) =>
    updateUser(current?.data ? { displayName } : { displayName, createdAt: serverTimestamp() })

  const value = {
    user,
    userData: current?.data,
    loading: user === undefined || (user !== null && current === null),
    loadError: current?.error,
    login,
    logout,
    saveName,
    updateUser,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

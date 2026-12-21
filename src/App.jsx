import { Navigate, Route, Routes } from 'react-router-dom'
import BottomNav from './components/BottomNav.jsx'
import { useAuth } from './contexts/AuthContext.jsx'
import { FavoritesProvider } from './contexts/FavoritesContext.jsx'
import { QuizProvider } from './contexts/QuizContext.jsx'
import { useScrollRestoration } from './hooks/useScrollRestoration.js'
import BrowseHome from './pages/browse/BrowseHome.jsx'
import PhraseDetail from './pages/browse/PhraseDetail.jsx'
import PhraseList from './pages/browse/PhraseList.jsx'
import ReadingList from './pages/browse/ReadingList.jsx'
import StoryPage from './pages/browse/StoryPage.jsx'
import QuizPage from './pages/quiz/QuizPage.jsx'
import QuizWrongItem from './pages/quiz/QuizWrongItem.jsx'
import LoginPage from './pages/LoginPage.jsx'
import PartyPage from './pages/party/PartyPage.jsx'
import SetupNamePage from './pages/SetupNamePage.jsx'

// 依登入狀態決定顯示什麼
export default function App() {
  const { user, userData, loading, loadError, logout } = useAuth()

  if (loading) return <p className="empty">載入中…</p>

  // 未登入時，任何網址都導向登入頁
  if (!user) {
    return (
      <div className="app app-plain">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="app app-plain">
        <main className="page welcome">
          <p>讀取資料失敗（{loadError.code}）</p>
          <button type="button" className="button button-primary button-wide" onClick={() => window.location.reload()}>
            重新整理
          </button>
          <button type="button" className="button button-wide" onClick={logout}>
            登出
          </button>
        </main>
      </div>
    )
  }

  if (!userData?.displayName) {
    return (
      <div className="app app-plain">
        <SetupNamePage />
      </div>
    )
  }

  // 登出後這些狀態會一起清掉
  return (
    <FavoritesProvider key={user.uid}>
      <QuizProvider>
        <SignedInApp />
      </QuizProvider>
    </FavoritesProvider>
  )
}

function SignedInApp() {
  useScrollRestoration()

  return (
    <div className="app">
      <Routes>
        <Route path="/browse" element={<BrowseHome />} />
        <Route path="/browse/phrases" element={<PhraseList />} />
        <Route path="/browse/phrases/:id" element={<PhraseDetail />} />
        <Route path="/browse/readings" element={<ReadingList />} />
        <Route path="/browse/readings/:id" element={<StoryPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/quiz/wrong/:type/:id" element={<QuizWrongItem />} />
        <Route path="/party" element={<PartyPage />} />
        <Route path="*" element={<Navigate to="/browse" replace />} />
      </Routes>
      <BottomNav />
    </div>
  )
}

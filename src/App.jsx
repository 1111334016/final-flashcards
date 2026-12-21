import { Navigate, Route, Routes } from 'react-router-dom'
import BottomNav from './components/BottomNav.jsx'
import { useScrollRestoration } from './hooks/useScrollRestoration.js'
import BrowseHome from './pages/browse/BrowseHome.jsx'
import PhraseDetail from './pages/browse/PhraseDetail.jsx'
import PhraseList from './pages/browse/PhraseList.jsx'
import ReadingList from './pages/browse/ReadingList.jsx'
import StoryPage from './pages/browse/StoryPage.jsx'
import QuizPage from './pages/quiz/QuizPage.jsx'
import QuizWrongItem from './pages/quiz/QuizWrongItem.jsx'
import PartyPage from './pages/party/PartyPage.jsx'

export default function App() {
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

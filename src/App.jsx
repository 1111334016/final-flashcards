import { Navigate, Route, Routes } from 'react-router-dom'
import BottomNav from './components/BottomNav.jsx'
import BrowseHome from './pages/browse/BrowseHome.jsx'
import QuizSetup from './pages/quiz/QuizSetup.jsx'
import PartyPage from './pages/party/PartyPage.jsx'

export default function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/browse" element={<BrowseHome />} />
        <Route path="/quiz" element={<QuizSetup />} />
        <Route path="/party" element={<PartyPage />} />
        <Route path="*" element={<Navigate to="/browse" replace />} />
      </Routes>
      <BottomNav />
    </div>
  )
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { FavoritesProvider } from './contexts/FavoritesContext.jsx'
import { QuizProvider } from './contexts/QuizContext.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import './styles/theme.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <FavoritesProvider>
        <QuizProvider>
          <HashRouter>
            <App />
          </HashRouter>
        </QuizProvider>
      </FavoritesProvider>
    </ThemeProvider>
  </StrictMode>,
)

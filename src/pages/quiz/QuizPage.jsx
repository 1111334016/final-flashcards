import { useLayoutEffect, useRef } from 'react'
import { useQuiz } from '../../contexts/QuizContext.jsx'
import QuizResult from './QuizResult.jsx'
import QuizReview from './QuizReview.jsx'
import QuizRun from './QuizRun.jsx'
import QuizSetup from './QuizSetup.jsx'

// 依測驗進度顯示對應的畫面。切到其他分頁再回來，可以繼續作答
export default function QuizPage() {
  const { quiz } = useQuiz()
  const step = quiz ? `${quiz.phase}-${quiz.round}-${quiz.index}` : 'setup'
  const lastStep = useRef(step)

  // 換題或換畫面時回到最上方
  useLayoutEffect(() => {
    if (lastStep.current === step) return
    lastStep.current = step
    window.scrollTo(0, 0)
  }, [step])

  if (!quiz) return <QuizSetup />
  if (quiz.phase === 'run') return <QuizRun />
  if (quiz.phase === 'result') return <QuizResult />
  return <QuizReview />
}

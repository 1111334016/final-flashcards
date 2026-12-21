import EndQuizButton from '../../components/EndQuizButton.jsx'
import TopBar from '../../components/TopBar.jsx'
import { useQuiz } from '../../contexts/QuizContext.jsx'

// 錯題複習每輪結束的中間頁，以及全部完成的畫面
export default function QuizReview() {
  const { quiz, startReview, end } = useQuiz()
  const done = quiz.phase === 'done'
  return (
    <>
      <TopBar title="錯題複習" left={!done && <EndQuizButton />} />
      <main className="page review-message">
        <p>{done ? '全部完成！🎉' : `這輪還有 ${quiz.wrong.length} 題沒答對`}</p>
        <button type="button" className="button button-primary button-wide" onClick={done ? end : startReview}>
          {done ? '回到測驗設定' : '繼續'}
        </button>
      </main>
    </>
  )
}

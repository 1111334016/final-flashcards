import { createContext, useContext, useState } from 'react'
import { buildCards } from '../utils/quiz.js'

// 測驗狀態只存在記憶體中，重新整理就會消失
// quiz 是 null（尚未開始）或：
//   phase   'run' 作答中｜'result' 結果頁｜'break' 複習中間頁｜'done' 複習完成
//   review  是否為錯題複習
//   round   第幾輪（第一輪是 1）
//   cards   這一輪的題目，index 是目前這一題
//   chosen  閱讀題選了哪個選項（原始索引），還沒選是 null
//   wrong   這一輪答錯的題目
//   result  第一輪的成績 { total, wrong }，複習不會改到它
const QuizContext = createContext(null)

export function QuizProvider({ children }) {
  const [quiz, setQuiz] = useState(null)

  const start = (cards) =>
    setQuiz({ phase: 'run', review: false, round: 1, cards, index: 0, chosen: null, wrong: [], result: null })

  const choose = (option) => setQuiz((q) => (q.chosen === null ? { ...q, chosen: option } : q))

  // 記錄目前這一題的對錯，並進入下一題
  const answer = (correct) =>
    setQuiz((q) => {
      const wrong = correct ? q.wrong : [...q.wrong, q.cards[q.index]]
      const next = { ...q, wrong, chosen: null }
      if (q.index + 1 < q.cards.length) return { ...next, index: q.index + 1 }
      if (!q.review) return { ...next, phase: 'result', result: { total: q.cards.length, wrong } }
      return { ...next, phase: wrong.length > 0 ? 'break' : 'done' }
    })

  // 用上一輪答錯的題目開始新的一輪複習
  const startReview = () => {
    const cards = buildCards(quiz.wrong)
    setQuiz({ ...quiz, phase: 'run', review: true, round: quiz.round + 1, cards, index: 0, chosen: null, wrong: [] })
  }

  const end = () => setQuiz(null)

  return (
    <QuizContext.Provider value={{ quiz, start, choose, answer, startReview, end }}>{children}</QuizContext.Provider>
  )
}

export const useQuiz = () => useContext(QuizContext)

import { Navigate, useParams } from 'react-router-dom'
import PhraseContent from '../../components/PhraseContent.jsx'
import ReadingCard from '../../components/ReadingCard.jsx'
import Star from '../../components/Star.jsx'
import TopBar from '../../components/TopBar.jsx'
import { useQuiz } from '../../contexts/QuizContext.jsx'
import { useBack } from '../../hooks/useBack.js'
import { readings } from '../../utils/browse.js'
import { exampleById, phraseById } from '../../utils/quiz.js'

// 從結果頁點錯題進來看完整內容
export default function QuizWrongItem() {
  const { type, id } = useParams()
  const { quiz } = useQuiz()
  const back = useBack('/quiz')
  // 重新整理後測驗已經不在，回到設定頁
  const content = quiz?.result && renderItem(type, id, quiz.result.wrong)
  if (!content) return <Navigate to="/quiz" replace />

  return (
    <>
      <TopBar title={content.title} onBack={back} />
      <main className="page">{content.body}</main>
    </>
  )
}

function renderItem(type, id, wrong) {
  if (type === 'phrase' && phraseById.has(id)) {
    return {
      title: '片語',
      body: (
        <article className="card detail-card">
          <PhraseContent phrase={phraseById.get(id)} items={['phrase']} />
        </article>
      ),
    }
  }

  if (type === 'example' && exampleById.has(id)) {
    const example = exampleById.get(id)
    return {
      title: '例句',
      body: (
        <article className="card detail-card">
          <div className="example-en">
            <p lang="en">{example.en}</p>
            <Star type="example" id={id} label="例句" />
          </div>
          <p className="example-zh">{example.zh}</p>
          <p className="example-source">
            所屬片語：<span lang="en">{example.phrase.phrase}</span>
            <br />
            {example.phrase.meaning}
          </p>
        </article>
      ),
    }
  }

  const story = type === 'story' && readings.find((s) => s.id === id)
  if (!story) return null
  const wrongIds = new Set(wrong.map((card) => card.id))
  return {
    title: story.title,
    body: story.questions.map(
      (question, i) =>
        wrongIds.has(question.id) && <ReadingCard key={question.id} question={question} number={i + 1} />,
    ),
  }
}

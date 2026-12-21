import { Link } from 'react-router-dom'
import TopBar from '../../components/TopBar.jsx'
import { useQuiz } from '../../contexts/QuizContext.jsx'
import { exampleById, phraseById, questionById } from '../../utils/quiz.js'

export default function QuizResult() {
  const { quiz, startReview, end } = useQuiz()
  const { total, wrong } = quiz.result
  const correct = total - wrong.length
  const wrongIds = (type) => wrong.filter((card) => card.type === type).map((card) => card.id)

  // 閱讀錯題依故事合併
  const stories = new Map()
  for (const id of wrongIds('question')) {
    const { story } = questionById.get(id)
    stories.set(story, (stories.get(story) ?? 0) + 1)
  }

  return (
    <>
      <TopBar title="測驗結果" />
      <main className="page">
        <div className="score">
          <p className="score-percent">{Math.round((correct / total) * 100)}%</p>
          <p>
            答對 {correct} / {total}
          </p>
        </div>
        <WrongGroup
          title="片語"
          rows={wrongIds('phrase').map((id) => ({ to: `phrase/${id}`, text: phraseById.get(id).phrase }))}
        />
        <WrongGroup
          title="例句"
          rows={wrongIds('example').map((id) => ({ to: `example/${id}`, text: exampleById.get(id).en }))}
        />
        <WrongGroup
          title="閱讀"
          rows={[...stories].map(([story, count]) => ({
            to: `story/${story.id}`,
            text: story.title,
            suffix: `× 錯 ${count} 題`,
          }))}
        />
        <div className="result-actions">
          {wrong.length > 0 && (
            <button type="button" className="button button-primary" onClick={startReview}>
              錯題複習
            </button>
          )}
          <button type="button" className="button" onClick={end}>
            結束
          </button>
        </div>
      </main>
    </>
  )
}

function WrongGroup({ title, rows }) {
  if (rows.length === 0) return null
  return (
    <section className="group">
      <h2 className="group-title">{title}</h2>
      <ul className="card list">
        {rows.map((row) => (
          <li key={row.to} className="row">
            <Link className="row-link wrong-link" to={`/quiz/wrong/${row.to}`}>
              <span className="wrong-text" lang="en">
                {row.text}
              </span>
              {row.suffix && <span className="wrong-count">{row.suffix}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

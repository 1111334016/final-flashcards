import EndQuizButton from '../../components/EndQuizButton.jsx'
import FlipCard from '../../components/FlipCard.jsx'
import QuizQuestion from '../../components/QuizQuestion.jsx'
import TopBar from '../../components/TopBar.jsx'
import { useQuiz } from '../../contexts/QuizContext.jsx'
import { TYPE_LABELS, exampleById, phraseById, questionById } from '../../utils/quiz.js'

export default function QuizRun() {
  const { quiz, choose, answer } = useQuiz()
  const card = quiz.cards[quiz.index]
  // 每一輪、每一題的 key 都不同，換卡時會重置翻面狀態
  const cardKey = `${quiz.round}-${card.id}`

  return (
    <>
      <TopBar
        left={<EndQuizButton />}
        title={`${TYPE_LABELS[card.type]}　${quiz.index + 1} / ${quiz.cards.length}`}
      />
      <main className="page">
        {card.type === 'question' ? (
          <QuestionStep key={cardKey} card={card} chosen={quiz.chosen} choose={choose} answer={answer} />
        ) : (
          <>
            <FlashCard key={cardKey} card={card} />
            <div className="grade-buttons">
              <button type="button" className="grade grade-good" onClick={() => answer(true)}>
                熟
              </button>
              <button type="button" className="grade grade-unsure" onClick={() => answer(false)}>
                不熟
              </button>
              <button type="button" className="grade grade-bad" onClick={() => answer(false)}>
                不會
              </button>
            </div>
          </>
        )}
      </main>
    </>
  )
}

function FlashCard({ card }) {
  if (card.type === 'phrase') {
    const phrase = phraseById.get(card.id)
    return <FlipCard type="phrase" id={card.id} label="片語" front={phrase.phrase} back={phrase.meaning} />
  }
  const example = exampleById.get(card.id)
  return (
    <FlipCard
      type="example"
      id={card.id}
      label="例句"
      tag={example.phrase.phrase}
      front={example.en}
      back={example.zh}
    />
  )
}

function QuestionStep({ card, chosen, choose, answer }) {
  const question = questionById.get(card.id)
  return (
    <>
      <QuizQuestion question={question} optionOrder={card.optionOrder} chosen={chosen} onChoose={choose} />
      {chosen !== null && (
        <button
          type="button"
          className="button button-primary button-wide"
          onClick={() => answer(chosen === question.answerIndex)}
        >
          下一題
        </button>
      )}
    </>
  )
}

import Star from './Star.jsx'

// 測驗用的閱讀卡：選項依 optionOrder 顯示，選了之後鎖定並顯示對錯
export default function QuizQuestion({ question, optionOrder, chosen, onChoose }) {
  const answered = chosen !== null
  return (
    <article className="card reading-card">
      <div className="reading-card-top">
        <span className="tag" lang="en">
          {question.story.title}
        </span>
        <Star type="question" id={question.id} label="這一題" />
      </div>
      <h2 className="reading-question" lang="en">
        {question.question}
      </h2>
      <div className="options">
        {optionOrder.map((original, i) => {
          const correct = answered && original === question.answerIndex
          const wrong = answered && original === chosen && !correct
          return (
            <button
              key={original}
              type="button"
              className={['option', correct && 'option-correct', wrong && 'option-wrong'].filter(Boolean).join(' ')}
              disabled={answered}
              onClick={() => onChoose(original)}
            >
              <span>({'ABCD'[i]})</span>
              <span className="option-text" lang="en">
                {question.options[original]}
              </span>
              {correct && (
                <span role="img" aria-label="正確答案">
                  ✓
                </span>
              )}
              {wrong && (
                <span role="img" aria-label="答錯">
                  ✗
                </span>
              )}
            </button>
          )
        })}
      </div>
      {answered && question.note && (
        <p className="note">
          補充說明：<span lang="en">{question.note}</span>
        </p>
      )}
    </article>
  )
}

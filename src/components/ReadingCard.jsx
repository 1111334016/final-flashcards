import Star from './Star.jsx'

// 顯示題目、原始順序選項與正確答案；傳入 storyTitle 時在左上角標示出處
export default function ReadingCard({ question, number, storyTitle }) {
  return (
    <article className="card reading-card">
      <div className="reading-card-top">
        <span className={storyTitle ? 'tag' : 'reading-number'}>{storyTitle ?? `第 ${number} 題`}</span>
        <Star type="question" id={question.id} label={`第 ${number} 題`} />
      </div>
      <h2 className="reading-question" lang="en">
        {number}. {question.question}
      </h2>
      <ol className="options">
        {question.options.map((option, i) => {
          const correct = i === question.answerIndex
          return (
            <li key={option} className={correct ? 'option option-correct' : 'option'}>
              <span>({'ABCD'[i]})</span>
              <span className="option-text" lang="en">
                {option}
              </span>
              {correct && (
                <span role="img" aria-label="正確答案">
                  ✓
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {question.note && (
        <p className="note">
          補充說明：<span lang="en">{question.note}</span>
        </p>
      )}
    </article>
  )
}

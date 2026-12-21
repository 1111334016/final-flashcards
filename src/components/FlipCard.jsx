import { useState } from 'react'
import Star from './Star.jsx'

// 點擊翻面的閃存卡。換題時由外層換 key，新卡一定從正面開始且不播放動畫
export default function FlipCard({ type, id, label, tag, front, back }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <div className="flip-card">
      <button
        type="button"
        className={flipped ? 'flip-inner flipped' : 'flip-inner'}
        onClick={() => setFlipped(!flipped)}
      >
        <span className="card flip-face" aria-hidden={flipped}>
          {tag && (
            <span className="tag flip-tag" lang="en">
              {tag}
            </span>
          )}
          <span className="flip-text" lang="en">
            {front}
          </span>
        </span>
        <span className="card flip-face flip-back" aria-hidden={!flipped}>
          <span className="flip-text">{back}</span>
        </span>
      </button>
      {/* 星星放在翻轉元素之外，翻面時位置不變，點了也不會翻面 */}
      <div className="flip-star">
        <Star type={type} id={id} label={label} />
      </div>
    </div>
  )
}

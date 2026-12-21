import { MOODS } from '../../utils/party.js'

// 心情顏色的圓形，中間放表情符號，和派對畫面上的小球長得一樣
export default function MoodDot({ mood, large = false }) {
  const { color, emoji } = MOODS[mood]
  return (
    <span className={large ? 'mood-dot mood-dot-large' : 'mood-dot'} style={{ background: color }} aria-hidden="true">
      {emoji}
    </span>
  )
}

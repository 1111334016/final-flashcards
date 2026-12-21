import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { DAILY_LIMIT, MAX_LENGTH, MOODS } from '../../utils/party.js'
import { sendMessage } from '../../utils/partyApi.js'
import MoodDot from './MoodDot.jsx'

export default function MessageForm({ day, sentCount }) {
  const { user } = useAuth()
  const [mood, setMood] = useState(null)
  const [text, setText] = useState('')
  const [failed, setFailed] = useState(false)

  const remaining = Math.max(DAILY_LIMIT - sentCount, 0)
  const trimmed = text.trim()
  const canSend = mood !== null && trimmed.length > 0 && text.length <= MAX_LENGTH && remaining > 0

  const onSubmit = (e) => {
    e.preventDefault()
    if (!canSend) return
    setFailed(false)
    setText('')
    sendMessage({ uid: user.uid, day, sentToday: sentCount > 0, text: trimmed, mood }).catch((error) => {
      console.error(error)
      setFailed(true)
      // 把沒送出的文字放回來；如果已經在打下一則就不蓋掉
      setText((current) => current || trimmed)
    })
  }

  return (
    <form
      className="message-form"
      onSubmit={onSubmit}
      // 打字中點心情或送出時不要收起鍵盤，否則按鈕會在點下去的瞬間移位
      onMouseDown={(e) => {
        if (e.target.closest('button')) e.preventDefault()
      }}
    >
      <div className="moods" role="radiogroup" aria-label="心情">
        {Object.entries(MOODS).map(([key, { name }]) => (
          <button
            key={key}
            type="button"
            className="mood"
            role="radio"
            aria-checked={mood === key}
            aria-label={name}
            onClick={() => setMood(key)}
          >
            <MoodDot mood={key} />
          </button>
        ))}
      </div>
      <p className="mood-name">{mood ? MOODS[mood].name : '先選一個心情'}</p>
      <div className="message-row">
        <textarea
          className="text-input"
          rows={2}
          maxLength={MAX_LENGTH}
          aria-label="訊息"
          placeholder="想說什麼？"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="button button-primary" disabled={!canSend}>
          送出
        </button>
      </div>
      <div className="message-status">
        <span role="status">
          {failed
            ? '送出失敗，請再試一次'
            : remaining > 0
              ? `今天還可以傳 ${remaining} 則`
              : `今天的 ${DAILY_LIMIT} 則已經用完，凌晨 12:00 後可以再傳`}
        </span>
        <span>
          {text.length} / {MAX_LENGTH}
        </span>
      </div>
    </form>
  )
}

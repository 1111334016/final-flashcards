import { useEffect, useMemo, useState } from 'react'
import Modal from '../../components/Modal.jsx'
import TopBar from '../../components/TopBar.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { useKeyboardArea } from '../../hooks/useKeyboardArea.js'
import { useTaipeiDay } from '../../hooks/useTaipeiDay.js'
import { MOODS } from '../../utils/party.js'
import { deleteOldMessages, subscribeMessages } from '../../utils/partyApi.js'
import BallCanvas from './BallCanvas.jsx'
import MessageForm from './MessageForm.jsx'
import MoodDot from './MoodDot.jsx'

const NO_IDS = []

export default function PartyPage() {
  const { userData } = useAuth()
  const day = useTaipeiDay()
  const keyboardArea = useKeyboardArea()
  // 都記著屬於哪一天，凌晨換日後舊的就不再顯示
  const [feed, setFeed] = useState(null)
  const [selected, setSelected] = useState(null)

  // 只在派對頁面監聽；換日時改聽新的一天
  useEffect(
    () =>
      subscribeMessages(
        day,
        (messages) => setFeed({ day, messages }),
        (error) => {
          console.error(error)
          setFeed({ day, error })
        },
      ),
    [day],
  )

  useCleanup(day)

  const current = feed?.day === day ? feed : null
  const messages = current?.messages ?? null

  const ids = userData.partyDay?.toMillis() === day ? userData.myMessageIds : NO_IDS
  const myIds = useMemo(() => new Set(ids), [ids])

  const message = selected?.day === day ? selected.message : null
  const closeMessage = () => setSelected(null)

  return (
    // 打字時整個派對畫面只佔鍵盤上方的範圍，「送出」才不會被擋住
    <div className={keyboardArea ? 'party party-typing' : 'party'} style={keyboardArea ?? undefined}>
      <TopBar title={`歡迎，${userData.displayName}`} />
      <main className="party-main">
        <div className="party-stage">
          <BallCanvas
            messages={messages}
            myIds={myIds}
            onSelect={(id) => setSelected({ day, message: messages.find((m) => m.id === id) })}
          />
          {messages?.length === 0 && <p className="party-hint">今天還沒有訊息，來當第一個吧</p>}
          {current?.error && <p className="party-hint">讀取訊息失敗（{current.error.code}）</p>}
        </div>
        <MessageForm day={day} sentCount={ids.length} />
      </main>
      {message && (
        <Modal label="訊息內容" onClose={closeMessage} closeOnOutside>
          <p className="message-mood">
            <MoodDot mood={message.mood} large />
            {MOODS[message.mood].name}
          </p>
          <p className="message-text">{message.text}</p>
          <div className="dialog-actions">
            <button type="button" className="button" onClick={closeMessage}>
              關閉
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

// 刪除今天以前的訊息。進入頁面時馬上做；停留到凌晨時隨機延遲，
// 避免大家同時讀取同一批舊訊息，浪費免費額度
function useCleanup(day) {
  const [firstDay] = useState(day)
  useEffect(() => {
    const delay = day === firstDay ? 0 : 5000 + Math.random() * 55000
    // 失敗時不影響使用（例如別人剛好也在刪），下一個進來的人會再清一次
    const timer = setTimeout(() => deleteOldMessages(day).catch(console.warn), delay)
    return () => clearTimeout(timer)
  }, [day, firstDay])
}

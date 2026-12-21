import { useEffect, useRef, useState } from 'react'

const START_DISTANCE = 10 // 移動超過這個距離才判定為左右滑動
const SWIPE_DISTANCE = 60 // 放開時超過這個距離才換卡
const ANIMATION_MS = 240 // 要和 theme.css 的 .deck-card 一致

// 可左右滑動的閃存卡。ids 是所有卡片的順序，往左滑到下一張、往右滑回上一張
export default function SwipeDeck({ ids, index, onChange, renderCard }) {
  const currentId = ids[index]
  const deckRef = useRef(null)
  const start = useRef(null)
  const timer = useRef(null)
  // motion 只對 motion.id 那張卡有效，換卡後自動失效，不會閃現舊的位置
  const [motion, setMotion] = useState(null)
  const active = motion?.id === currentId ? motion : null
  const offset = active?.offset ?? 0

  useEffect(() => () => clearTimeout(timer.current), [])

  const onPointerDown = (e) => {
    if (!e.isPrimary || e.button !== 0 || active?.phase === 'leave') return
    start.current = { pointerId: e.pointerId, x: e.clientX, dragging: false }
  }

  const onPointerMove = (e) => {
    const s = start.current
    if (s?.pointerId !== e.pointerId) return
    if (e.buttons === 0) {
      // 滑鼠在卡片外放開
      start.current = null
      return
    }
    const dx = e.clientX - s.x
    if (!s.dragging) {
      if (Math.abs(dx) < START_DISTANCE) return
      s.dragging = true
      deckRef.current.setPointerCapture(e.pointerId)
    }
    // 第一張或最後一張沒有卡可以換，只能拉動一點點
    const hasTarget = ids[dx > 0 ? index - 1 : index + 1] !== undefined
    setMotion({ id: currentId, phase: 'drag', offset: hasTarget ? dx : dx * 0.2 })
  }

  const finish = (e, cancelled) => {
    const s = start.current
    if (s?.pointerId !== e.pointerId) return
    start.current = null
    if (!s.dragging) return
    const dx = e.clientX - s.x
    const target = dx > 0 ? index - 1 : index + 1
    if (cancelled || Math.abs(dx) < SWIPE_DISTANCE || ids[target] === undefined) {
      setMotion({ id: currentId, phase: 'back', offset: 0 })
      return
    }
    const distance = deckRef.current.offsetWidth * 1.3
    setMotion({ id: currentId, phase: 'leave', offset: dx > 0 ? distance : -distance })
    timer.current = setTimeout(() => onChange(target), ANIMATION_MS)
  }

  // 只畫前後各一張，底下那張在滑動時才看得到
  const visible = [index - 1, index, index + 1].filter((i) => ids[i] !== undefined)
  const underIndex = offset > 0 ? index - 1 : offset < 0 ? index + 1 : null

  const cardStyle = (i) => {
    if (i === index) return { transform: offset ? `translateX(${offset}px) rotate(${offset * 0.02}deg)` : undefined }
    if (i !== underIndex) return { visibility: 'hidden' }
    const progress = active.phase === 'leave' ? 1 : Math.min(Math.abs(offset) / 300, 1)
    return { transform: `scale(${0.94 + 0.06 * progress})` }
  }

  return (
    <div
      ref={deckRef}
      className="deck"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e, false)}
      onPointerCancel={(e) => finish(e, true)}
    >
      {visible.map((i) => (
        <article
          key={ids[i]}
          className={[
            'card deck-card',
            i === index && 'deck-card-current',
            active && active.phase !== 'drag' && (i === index || i === underIndex) && 'deck-card-animated',
          ]
            .filter(Boolean)
            .join(' ')}
          style={cardStyle(i)}
        >
          {renderCard(i)}
        </article>
      ))}
    </div>
  )
}

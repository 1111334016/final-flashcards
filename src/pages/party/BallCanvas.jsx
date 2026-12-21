import { useEffect, useRef } from 'react'
import { ballRadius, createBall, findBall, stepBalls } from '../../utils/balls.js'
import { MOODS } from '../../utils/party.js'

const EMOJI_SIZE = 96 // 表情圖片的邊長，縮小貼上時才清楚
const MAX_STEP = 1 / 30 // 分頁暫停後回來時，避免球一次跳太遠

// messages：目前要顯示的訊息，還沒載入時是 null；myIds：自己發的訊息 ID
export default function BallCanvas({ messages, myIds, onSelect }) {
  const canvasRef = useRef(null)
  // 小球每一格都在動，放在 ref 裡，不經過 React 重新繪製
  const world = useRef({ balls: [], width: 0, height: 0, radius: 0, loaded: false, myIds })

  useEffect(() => {
    world.current.myIds = myIds
  }, [myIds])

  // 訊息變動時：新的加入，不在清單裡的淡出
  useEffect(() => {
    const w = world.current
    const ids = new Set(messages?.map((m) => m.id))
    for (const ball of w.balls) if (!ids.has(ball.id)) ball.leaving = true
    if (!messages) {
      w.loaded = false
      return
    }
    const existing = new Set(w.balls.filter((b) => !b.leaving).map((b) => b.id))
    const radius = w.radius || 24
    for (const message of messages) {
      // 進入頁面時已有的訊息直接出現，之後的新訊息從下方浮上來
      if (!existing.has(message.id)) w.balls.push(createBall(message, w.width, w.height, radius, w.loaded))
    }
    w.loaded = true
  }, [messages])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const w = world.current
    let frame
    let last = performance.now()

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      const ratio = window.devicePixelRatio || 1
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      // 第一次量到尺寸前就加入的球，重新分散位置
      if (w.width === 0) {
        for (const ball of w.balls) {
          ball.x = Math.random() * width
          ball.y = Math.random() * height
        }
      }
      w.width = width
      w.height = height
    }

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, MAX_STEP)
      last = now
      const target = ballRadius(w.width, w.height, w.balls.length)
      // 半徑慢慢變化，球數改變時不會突然跳動
      w.radius = w.radius ? w.radius + (target - w.radius) * Math.min(dt * 3, 1) : target
      w.balls = stepBalls(w.balls, w.width, w.height, w.radius, dt)
      draw(ctx, w)
      frame = requestAnimationFrame(tick)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    frame = requestAnimationFrame(tick)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  const onClick = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const w = world.current
    const ball = findBall(w.balls, e.clientX - rect.left, e.clientY - rect.top, w.radius)
    if (ball) onSelect(ball.id)
  }

  return (
    <canvas ref={canvasRef} className="party-canvas" role="img" aria-label="匿名訊息小球，點一下可以看內容" onClick={onClick} />
  )
}

// 每種表情只畫一次，之後貼圖就好，球很多時手機才不會卡
const emojiImages = new Map()
function emojiImage(mood) {
  let image = emojiImages.get(mood)
  if (!image) {
    image = document.createElement('canvas')
    image.width = EMOJI_SIZE
    image.height = EMOJI_SIZE
    const ctx = image.getContext('2d')
    ctx.font = `${EMOJI_SIZE * 0.8}px sans-serif`
    ctx.textAlign = 'center'
    // 依實際繪製範圍垂直置中，各系統的表情高度不同
    const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = ctx.measureText(MOODS[mood].emoji)
    ctx.fillText(MOODS[mood].emoji, EMOJI_SIZE / 2, (EMOJI_SIZE + up - down) / 2)
    emojiImages.set(mood, image)
  }
  return image
}

function draw(ctx, { balls, width, height, radius, myIds }) {
  ctx.clearRect(0, 0, width, height)
  for (const ball of balls) {
    const r = radius * ball.size
    ctx.globalAlpha = ball.alpha
    ctx.fillStyle = MOODS[ball.mood].color
    ctx.beginPath()
    ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2)
    ctx.fill()
    const side = r * 1.5 // 圖片含留白，表情實際約為半徑的 1.2 倍
    ctx.drawImage(emojiImage(ball.mood), ball.x - side / 2, ball.y - side / 2, side, side)
    if (myIds.has(ball.id)) {
      // 自己的球：白色外框，外圍加一圈細灰線，淺色背景也看得出來
      ctx.lineWidth = 3
      ctx.strokeStyle = 'rgb(255 255 255 / 90%)'
      ctx.beginPath()
      ctx.arc(ball.x, ball.y, r - 1.5, 0, Math.PI * 2)
      ctx.stroke()
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgb(90 100 120 / 55%)'
      ctx.beginPath()
      ctx.arc(ball.x, ball.y, r + 0.5, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
}

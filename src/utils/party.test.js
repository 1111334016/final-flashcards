import { describe, expect, it } from 'vitest'
import { ballRadius, createBall, findBall, stepBalls } from './balls.js'
import { DAY_MS, taipeiDayStart } from './party.js'

describe('taipeiDayStart', () => {
  it('以台灣時間凌晨 12:00 換日', () => {
    const midnight = Date.parse('2026-12-21T00:00:00+08:00')
    expect(taipeiDayStart(midnight)).toBe(midnight)
    expect(taipeiDayStart(midnight - 1)).toBe(midnight - DAY_MS)
    expect(taipeiDayStart(Date.parse('2026-12-21T07:59:59+08:00'))).toBe(midnight)
    expect(taipeiDayStart(Date.parse('2026-12-21T23:59:59+08:00'))).toBe(midnight)
  })
})

describe('小球', () => {
  it('手機上半徑 20～28px，球很多時縮小', () => {
    expect(ballRadius(360, 330, 10)).toBeGreaterThanOrEqual(20)
    expect(ballRadius(360, 330, 10)).toBeLessThanOrEqual(28)
    expect(ballRadius(360, 330, 100)).toBeLessThan(20)
  })

  it('100 顆球跑 60 秒都留在畫面內，且不會停下來或暴衝', () => {
    const [w, h] = [360, 330]
    const r = ballRadius(w, h, 100)
    let balls = Array.from({ length: 100 }, (_, i) => createBall({ id: `${i}`, mood: 'happy' }, w, h, r, i % 2 === 0))
    for (let t = 0; t < 3600; t++) balls = stepBalls(balls, w, h, r, 1 / 60)
    expect(balls).toHaveLength(100)
    for (const ball of balls) {
      expect(ball.entering).toBe(false)
      expect(ball.x).toBeGreaterThan(-r)
      expect(ball.x).toBeLessThan(w + r)
      expect(ball.y).toBeGreaterThan(-r)
      expect(ball.y).toBeLessThan(h + r)
      expect(Math.hypot(ball.vx, ball.vy)).toBeLessThan(200)
    }
  })

  it('離開的球淡出後消失，也點不到', () => {
    const ball = { ...createBall({ id: 'a', mood: 'sad' }, 300, 300, 20, false), x: 100, y: 100, alpha: 1 }
    expect(findBall([ball], 105, 100, 20)).toBe(ball)
    expect(findBall([ball], 200, 200, 20)).toBeNull()
    ball.leaving = true
    expect(findBall([ball], 100, 100, 20)).toBeNull()
    let balls = [ball]
    for (let t = 0; t < 60; t++) balls = stepBalls(balls, 300, 300, 20, 1 / 60)
    expect(balls).toHaveLength(0)
  })
})

// 小球的物理：漂浮、碰牆反彈、球與球碰撞
// ball：{ id, mood, x, y, vx, vy, size, alpha, leaving, entering }

const MIN_SPEED = 8 // 每秒移動的像素
const MAX_SPEED = 45
const RISE_SPEED = 90
const FADE_SECONDS = 0.8
const MAX_COVERAGE = 0.4 // 所有球最多佔畫面的比例，太擠時縮小

// 依畫面寬度決定半徑；球很多時縮小，才有空間漂浮
export function ballRadius(width, height, count) {
  const byWidth = Math.min(Math.max(width * 0.07, 20), 36)
  return Math.min(byWidth, Math.sqrt((MAX_COVERAGE * width * height) / (Math.PI * Math.max(count, 1))))
}

// rise：從畫面下方浮上來；否則直接出現在隨機位置
export function createBall({ id, mood }, width, height, radius, rise) {
  const angle = Math.random() * Math.PI * 2
  const speed = MIN_SPEED + Math.random() * 20
  return {
    id,
    mood,
    size: 0.85 + Math.random() * 0.15,
    x: radius + Math.random() * Math.max(width - radius * 2, 0),
    y: rise ? height + radius : radius + Math.random() * Math.max(height - radius * 2, 0),
    vx: Math.cos(angle) * speed,
    vy: rise ? -RISE_SPEED : Math.sin(angle) * speed,
    alpha: rise ? 1 : 0,
    leaving: false,
    entering: rise,
  }
}

// 前進 dt 秒，回傳還留在畫面上的球
export function stepBalls(balls, width, height, radius, dt) {
  for (const ball of balls) {
    const r = radius * ball.size
    ball.alpha = Math.min(Math.max(ball.alpha + (ball.leaving ? -dt : dt) / FADE_SECONDS, 0), 1)
    ball.x += ball.vx * dt
    ball.y += ball.vy * dt

    if (ball.x < r) {
      ball.x = r
      ball.vx = Math.abs(ball.vx)
    } else if (ball.x > width - r) {
      ball.x = width - r
      ball.vx = -Math.abs(ball.vx)
    }
    if (ball.y < r) {
      ball.y = r
      ball.vy = Math.abs(ball.vy)
    } else if (ball.y > height - r) {
      // 剛浮上來的球先不受下邊界限制
      if (ball.entering) ball.vy = -RISE_SPEED
      else {
        ball.y = height - r
        ball.vy = -Math.abs(ball.vy)
      }
    } else ball.entering = false

    // 太快就慢慢減速，太慢就輕輕推一下，維持柔和的漂浮
    const speed = Math.hypot(ball.vx, ball.vy)
    if (speed > MAX_SPEED && !ball.entering) {
      const drag = Math.max(1 - 1.5 * dt, MAX_SPEED / speed)
      ball.vx *= drag
      ball.vy *= drag
    } else if (speed < MIN_SPEED) {
      const angle = speed > 0.01 ? Math.atan2(ball.vy, ball.vx) : Math.random() * Math.PI * 2
      ball.vx = Math.cos(angle) * MIN_SPEED
      ball.vy = Math.sin(angle) * MIN_SPEED
    }
  }

  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) collide(balls[i], balls[j], radius)
  }

  return balls.filter((ball) => !ball.leaving || ball.alpha > 0)
}

// 質量相同的彈性碰撞：先把重疊的球推開，再交換連心線方向的速度
function collide(a, b, radius) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const distance = Math.hypot(dx, dy)
  const overlap = radius * (a.size + b.size) - distance
  if (overlap <= 0) return
  const nx = distance > 0 ? dx / distance : 1
  const ny = distance > 0 ? dy / distance : 0
  a.x -= (nx * overlap) / 2
  a.y -= (ny * overlap) / 2
  b.x += (nx * overlap) / 2
  b.y += (ny * overlap) / 2
  const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
  if (approach <= 0) return
  a.vx -= approach * nx
  a.vy -= approach * ny
  b.vx += approach * nx
  b.vy += approach * ny
}

// 找出點到的球；球比較小時放寬到 22px，手指才好點
export function findBall(balls, x, y, radius) {
  let best = null
  let bestDistance = Infinity
  for (const ball of balls) {
    if (ball.leaving) continue
    const distance = Math.hypot(ball.x - x, ball.y - y)
    if (distance <= Math.max(radius * ball.size, 22) && distance < bestDistance) {
      best = ball
      bestDistance = distance
    }
  }
  return best
}

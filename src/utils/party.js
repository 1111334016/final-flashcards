// 每人每天最多幾則訊息，要和 firestore.rules 的 dailyLimit 一致
export const DAILY_LIMIT = 10
export const MAX_LENGTH = 100

export const MOODS = {
  happy: { name: '開心', emoji: '😊', color: '#FFD54F' },
  calm: { name: '平靜', emoji: '😌', color: '#64B5F6' },
  sad: { name: '難過', emoji: '😢', color: '#9575CD' },
  angry: { name: '生氣', emoji: '😠', color: '#E57373' },
  nervous: { name: '緊張', emoji: '😰', color: '#FFB74D' },
  normal: { name: '普通', emoji: '🙂', color: '#81C784' },
}

export const DAY_MS = 24 * 60 * 60 * 1000
const TAIPEI_OFFSET_MS = 8 * 60 * 60 * 1000

// 台灣時間當天凌晨 12:00 的時間（毫秒），不受裝置時區影響
export function taipeiDayStart(now) {
  return Math.floor((now + TAIPEI_OFFSET_MS) / DAY_MS) * DAY_MS - TAIPEI_OFFSET_MS
}

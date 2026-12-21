// 餘數相同或補題時的優先順序：片語 → 例句 → 閱讀
export const TYPE_ORDER = ['phrase', 'example', 'question']

const PERCENTS = {
  1: { phrase: 100, example: 100, question: 100 },
  2: { phrase: 50, example: 50, question: 50 },
  3: { phrase: 34, example: 33, question: 33 },
}

// 把總題數分配給勾選的範圍
// available：勾選範圍的可用題數，例如 { phrase: 42, question: 36 }，沒勾選的不要放進來
// 回傳各範圍題數；總題數超過可用總和時，以可用總和計算
export function distribute(total, available) {
  const types = TYPE_ORDER.filter((type) => available[type] !== undefined)
  if (types.length === 0) return {}
  const capped = Math.min(
    total,
    types.reduce((sum, type) => sum + available[type], 0),
  )

  // 最大餘數法。用整數百分比計算，避免小數誤差
  const shares = types.map((type) => {
    const share = capped * PERCENTS[types.length][type]
    return { type, count: Math.floor(share / 100), remainder: share % 100 }
  })
  let left = capped - shares.reduce((sum, s) => sum + s.count, 0)
  // sort 是穩定排序，餘數相同時維持 TYPE_ORDER 的順序
  for (const share of [...shares].sort((a, b) => b.remainder - a.remainder)) {
    if (left === 0) break
    share.count++
    left--
  }

  // 題目不夠的範圍取最大值，不足的依序補給其他範圍
  let shortage = 0
  for (const share of shares) {
    const count = Math.min(share.count, available[share.type])
    shortage += share.count - count
    share.count = count
  }
  for (const share of shares) {
    const extra = Math.min(shortage, available[share.type] - share.count)
    share.count += extra
    shortage -= extra
  }

  return Object.fromEntries(shares.map((s) => [s.type, s.count]))
}

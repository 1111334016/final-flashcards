import { useEffect, useState } from 'react'
import { DAY_MS, taipeiDayStart } from '../utils/party.js'

// 台灣時間今天凌晨 12:00（毫秒），到了隔天凌晨會自動更新
export function useTaipeiDay() {
  const [day, setDay] = useState(() => taipeiDayStart(Date.now()))

  useEffect(() => {
    const update = () => setDay(taipeiDayStart(Date.now()))
    let timer
    const schedule = () => {
      timer = setTimeout(
        () => {
          update()
          schedule()
        },
        taipeiDayStart(Date.now()) + DAY_MS - Date.now(),
      )
    }
    schedule()
    // 手機休眠時計時器會停住，回到畫面時再確認一次
    document.addEventListener('visibilitychange', update)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return day
}

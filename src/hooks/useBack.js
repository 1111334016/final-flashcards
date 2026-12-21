import { useNavigate } from 'react-router-dom'

// 有上一頁就返回（保留篩選與捲動位置），直接開網址進來時則回到上一層
export function useBack(parentPath) {
  const navigate = useNavigate()
  return () => {
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate(parentPath, { replace: true })
  }
}

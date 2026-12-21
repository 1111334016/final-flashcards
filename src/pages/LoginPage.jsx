import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import { isInAppBrowser } from '../utils/inAppBrowser.js'

const ERRORS = {
  'auth/popup-blocked': '瀏覽器擋住了登入視窗，請允許彈出式視窗後再試一次',
  'auth/unauthorized-domain': '這個網址還沒加到 Firebase 的授權網域',
  'auth/operation-not-allowed': 'Firebase 還沒啟用 Google 登入',
  'auth/network-request-failed': '網路連線失敗，請確認網路後再試一次',
}
// 使用者自己關掉登入視窗，不用顯示錯誤
const IGNORED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']

export default function LoginPage() {
  return (
    <main className="page welcome">
      <h1>期末英文閃存卡</h1>
      <p>用片語和閱讀閃存卡，準備英文期末考。</p>
      {isInAppBrowser() ? <OpenInBrowser /> : <GoogleLogin />}
    </main>
  )
}

function GoogleLogin() {
  const { login } = useAuth()
  const [error, setError] = useState('')

  const onClick = () => {
    setError('')
    login().catch((e) => {
      if (IGNORED.includes(e.code)) return
      console.error(e)
      setError(ERRORS[e.code] ?? `登入失敗（${e.code ?? e.message}）`)
    })
  }

  return (
    <>
      <button type="button" className="button button-primary button-wide" onClick={onClick}>
        使用 Google 登入
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </>
  )
}

function OpenInBrowser() {
  const [status, setStatus] = useState('')
  const url = window.location.href

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('已複製')
    } catch {
      setStatus('無法自動複製，請長按下方網址複製')
    }
  }

  return (
    <>
      <p className="card notice">請點右上角 ⋯，選擇「用預設瀏覽器開啟」或用 Chrome／Safari 開啟</p>
      <button type="button" className="button button-primary button-wide" onClick={copy}>
        複製網址
      </button>
      <p role="status">{status}</p>
      <p className="url">{url}</p>
    </>
  )
}

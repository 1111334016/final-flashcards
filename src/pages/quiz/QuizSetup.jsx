import { useState } from 'react'
import TopBar from '../../components/TopBar.jsx'
import { useFavorites } from '../../contexts/FavoritesContext.jsx'
import { useQuiz } from '../../contexts/QuizContext.jsx'
import { TYPE_ORDER, distribute } from '../../utils/distribute.js'
import { TYPE_LABELS, getPool, pickCards } from '../../utils/quiz.js'

const DEFAULT_COUNT = '20'

// 輸入的文字轉成題數：超過上限時用上限，空白或非數字時是 0
function toCount(text, max) {
  return /^\d+$/.test(text) ? Math.min(Number(text), max) : 0
}

export default function QuizSetup() {
  const { isFav } = useFavorites()
  const { start } = useQuiz()
  const [selected, setSelected] = useState([])
  const [favOnly, setFavOnly] = useState(false)
  const [mode, setMode] = useState('total')
  const [counts, setCounts] = useState({ phrase: DEFAULT_COUNT, example: DEFAULT_COUNT, question: DEFAULT_COUNT })
  const [total, setTotal] = useState(DEFAULT_COUNT)

  const pools = Object.fromEntries(TYPE_ORDER.map((type) => [type, getPool(type, favOnly, isFav)]))
  const types = TYPE_ORDER.filter((type) => selected.includes(type))
  const maxTotal = types.reduce((sum, type) => sum + pools[type].length, 0)

  const canStart =
    types.length > 0 &&
    types.every((type) => pools[type].length > 0) &&
    (mode === 'total'
      ? toCount(total, maxTotal) > 0
      : types.every((type) => toCount(counts[type], pools[type].length) > 0))

  const toggleType = (type) =>
    setSelected(selected.includes(type) ? selected.filter((t) => t !== type) : [...selected, type])

  const onSubmit = (e) => {
    e.preventDefault()
    if (!canStart) return
    const byType = (getValue) => Object.fromEntries(types.map((type) => [type, getValue(type)]))
    const finalCounts =
      mode === 'total'
        ? distribute(
            toCount(total, maxTotal),
            byType((type) => pools[type].length),
          )
        : byType((type) => toCount(counts[type], pools[type].length))
    start(pickCards(finalCounts, pools))
  }

  return (
    <>
      <TopBar title="測驗" />
      <main className="page">
        <form className="quiz-setup" onSubmit={onSubmit}>
          <fieldset className="card setup-group">
            <legend>範圍</legend>
            {TYPE_ORDER.map((type) => {
              const checked = selected.includes(type)
              const max = pools[type].length
              return (
                <div key={type} className="setup-type">
                  <label className="check-row">
                    <input type="checkbox" checked={checked} onChange={() => toggleType(type)} />
                    {TYPE_LABELS[type]}（共 {max}）
                  </label>
                  {checked && max === 0 && <p className="setup-error">沒有收藏的題目</p>}
                  {checked && max > 0 && mode === 'separate' && (
                    <CountInput
                      label={`${TYPE_LABELS[type]}題數`}
                      value={counts[type]}
                      max={max}
                      onChange={(value) => setCounts((prev) => ({ ...prev, [type]: value }))}
                    />
                  )}
                </div>
              )
            })}
          </fieldset>

          <label className="card check-row setup-fav">
            <input type="checkbox" checked={favOnly} onChange={(e) => setFavOnly(e.target.checked)} />
            只考收藏的題目
          </label>

          <fieldset className="card setup-group">
            <legend>題數方式</legend>
            <div className="view-switch setup-mode" role="group" aria-label="題數方式">
              <button type="button" aria-pressed={mode === 'separate'} onClick={() => setMode('separate')}>
                分別設定
              </button>
              <button type="button" aria-pressed={mode === 'total'} onClick={() => setMode('total')}>
                總題數
              </button>
            </div>
            {mode === 'total' && <CountInput label="總題數" value={total} max={maxTotal} onChange={setTotal} />}
          </fieldset>

          <button type="submit" className="button button-primary button-wide" disabled={!canStart}>
            開始
          </button>
        </form>
      </main>
    </>
  )
}

// value 是使用者輸入的文字；超過 max 時畫面直接顯示 max 並提示
function CountInput({ label, value, max, onChange }) {
  const over = max > 0 && /^\d+$/.test(value) && Number(value) > max
  return (
    <div className="count-input">
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={label}
        value={over ? String(max) : value}
        onChange={(e) => onChange(e.target.value.trim())}
      />
      <span>題</span>
      <button type="button" className="button" disabled={max === 0} onClick={() => onChange(String(max))}>
        全部
      </button>
      {over && (
        <p className="count-hint" role="status">
          最多 {max} 題，已自動調整
        </p>
      )}
    </div>
  )
}

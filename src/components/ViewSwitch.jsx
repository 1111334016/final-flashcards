// 「全部｜只看收藏」切換
export default function ViewSwitch({ favOnly, onChange }) {
  return (
    <div className="view-switch" role="group" aria-label="顯示範圍">
      <button type="button" aria-pressed={!favOnly} onClick={() => onChange(false)}>
        全部
      </button>
      <button type="button" aria-pressed={favOnly} onClick={() => onChange(true)}>
        只看收藏
      </button>
    </div>
  )
}

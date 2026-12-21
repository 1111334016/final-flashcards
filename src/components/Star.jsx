import { useFavorites } from '../contexts/FavoritesContext.jsx'

// type：'phrase' | 'example' | 'question'；label 說明收藏的是哪個項目
export default function Star({ type, id, label }) {
  const { isFav, toggleFav } = useFavorites()
  const on = isFav(type, id)
  return (
    <button
      type="button"
      className={on ? 'icon-button star star-on' : 'icon-button star'}
      aria-label={`收藏${label}`}
      aria-pressed={on}
      onClick={(e) => {
        e.stopPropagation()
        toggleFav(type, id)
      }}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
        <path
          d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

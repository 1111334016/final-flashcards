import { Link, useSearchParams } from 'react-router-dom'
import TopBar from '../../components/TopBar.jsx'
import ViewSwitch from '../../components/ViewSwitch.jsx'
import { useFavorites } from '../../contexts/FavoritesContext.jsx'
import { useBack } from '../../hooks/useBack.js'
import { formatDate, readFilter, readings } from '../../utils/browse.js'

export default function ReadingList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { favOnly } = readFilter(searchParams)
  const { isFav } = useFavorites()
  const back = useBack('/browse')

  const stories = readings
    .map((story) => ({ ...story, favCount: story.questions.filter((q) => isFav('question', q.id)).length }))
    .filter((story) => !favOnly || story.favCount > 0)

  return (
    <>
      <TopBar title="閱讀" onBack={back} />
      <main className="page">
        <div className="filters">
          <ViewSwitch favOnly={favOnly} onChange={(on) => setSearchParams(on ? { view: 'fav' } : {}, { replace: true })} />
        </div>
        {stories.length === 0 ? (
          <p className="empty">還沒有收藏的項目</p>
        ) : (
          <ul className="card list">
            {stories.map((story) => (
              <li key={story.id} className="row">
                <Link
                  className="row-link"
                  to={{ pathname: `/browse/readings/${story.id}`, search: searchParams.toString() }}
                >
                  <span className="row-title" lang="en">
                    {story.title}
                  </span>
                  <span className="row-meta">
                    <span>{formatDate(story.date)}</span>
                    <span>{story.questions.length} 題</span>
                    {favOnly && <span className="tag">★ {story.favCount}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  )
}

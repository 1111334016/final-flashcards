import { useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import ReadingCard from '../../components/ReadingCard.jsx'
import TopBar from '../../components/TopBar.jsx'
import { useFavorites } from '../../contexts/FavoritesContext.jsx'
import { useBack } from '../../hooks/useBack.js'
import { readFilter, readings } from '../../utils/browse.js'

export default function StoryPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { favOnly } = readFilter(searchParams)
  const listPath = { pathname: '/browse/readings', search: searchParams.toString() }
  const back = useBack(listPath)
  const story = readings.find((s) => s.id === id)

  if (!story) return <Navigate to={listPath} replace />

  return (
    <>
      <TopBar title={story.title} onBack={back} />
      <main className="page">
        <StoryQuestions key={`${id}-${favOnly}`} story={story} favOnly={favOnly} />
      </main>
    </>
  )
}

function StoryQuestions({ story, favOnly }) {
  const { isFav, setManyFav } = useFavorites()
  // 只在進入時計算一次，取消收藏的卡片才不會立刻消失
  const [shownIds] = useState(() =>
    story.questions.filter((q) => !favOnly || isFav('question', q.id)).map((q) => q.id),
  )
  const allIds = story.questions.map((q) => q.id)
  const allFav = allIds.every((id) => isFav('question', id))

  if (shownIds.length === 0) return <p className="empty">還沒有收藏的項目</p>

  return (
    <>
      {!favOnly && (
        <div className="story-actions">
          <button type="button" className="button" onClick={() => setManyFav('question', allIds, !allFav)}>
            {allFav ? '取消全部' : '收藏全部'}
          </button>
        </div>
      )}
      {story.questions.map(
        (question, i) =>
          shownIds.includes(question.id) && (
            <ReadingCard
              key={question.id}
              question={question}
              number={i + 1}
              storyTitle={favOnly ? story.title : undefined}
            />
          ),
      )}
    </>
  )
}

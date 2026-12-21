import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PhraseContent from '../../components/PhraseContent.jsx'
import SwipeDeck from '../../components/SwipeDeck.jsx'
import TopBar from '../../components/TopBar.jsx'
import { useFavorites } from '../../contexts/FavoritesContext.jsx'
import { useBack } from '../../hooks/useBack.js'
import { buildPhraseList, phrases, readFilter } from '../../utils/browse.js'

export default function PhraseDetail() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { isFav } = useFavorites()
  const filter = readFilter(searchParams)
  const search = searchParams.toString()
  const listPath = { pathname: '/browse/phrases', search }
  const back = useBack(listPath)

  // 沿用進入時的清單，在這一頁取消收藏時項目才不會消失
  const [list] = useState(() => state?.list ?? buildPhraseList(filter, isFav))

  const index = list.findIndex((entry) => entry.id === id)
  if (index === -1) return <Navigate to={listPath} replace />

  const showCard = (i) => {
    navigate({ pathname: `/browse/phrases/${list[i].id}`, search }, { replace: true, state })
  }

  return (
    <>
      <TopBar title="片語" onBack={back} />
      <main className="page detail-page">
        <p className="pager">
          {index + 1} / {list.length}
          {list.length > 1 && <span>左右滑動切換</span>}
        </p>
        <SwipeDeck
          ids={list.map((entry) => entry.id)}
          index={index}
          onChange={showCard}
          renderCard={(i) => (
            <PhraseContent phrase={phrases.find((p) => p.id === list[i].id)} items={list[i].items} />
          )}
        />
      </main>
    </>
  )
}

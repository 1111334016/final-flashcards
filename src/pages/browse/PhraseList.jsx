import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Star from '../../components/Star.jsx'
import TopBar from '../../components/TopBar.jsx'
import ViewSwitch from '../../components/ViewSwitch.jsx'
import { useFavorites } from '../../contexts/FavoritesContext.jsx'
import { useBack } from '../../hooks/useBack.js'
import { FAV_KINDS, buildPhraseList, favItems, formatDate, formatMonth, phrases, readFilter } from '../../utils/browse.js'

export default function PhraseList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = readFilter(searchParams)
  const back = useBack('/browse')

  const setFilter = (favOnly, kind) => setSearchParams(favOnly ? { view: 'fav', kind } : {}, { replace: true })

  return (
    <>
      <TopBar title="片語" onBack={back} />
      <main className="page">
        <div className="filters">
          <ViewSwitch favOnly={filter.favOnly} onChange={(favOnly) => setFilter(favOnly, filter.kind)} />
          {filter.favOnly && (
            <select aria-label="收藏類型" value={filter.kind} onChange={(e) => setFilter(true, e.target.value)}>
              {FAV_KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          )}
        </div>
        {/* 切換篩選時換 key，重新計算清單 */}
        <PhraseRows key={`${filter.favOnly}-${filter.kind}`} filter={filter} search={searchParams.toString()} />
      </main>
    </>
  )
}

function PhraseRows({ filter, search }) {
  const { isFav } = useFavorites()
  // 清單只在進入時計算一次，取消收藏的列才不會立刻消失
  const [list] = useState(() => buildPhraseList(filter, isFav))

  if (list.length === 0) return <p className="empty">還沒有收藏的項目</p>

  const ids = new Set(list.map((entry) => entry.id))
  const groups = new Map()
  for (const phrase of phrases) {
    if (!ids.has(phrase.id)) continue
    const month = formatMonth(phrase.date)
    if (!groups.has(month)) groups.set(month, [])
    groups.get(month).push(phrase)
  }

  return [...groups].map(([month, items]) => (
    <section key={month} className="group">
      <h2 className="group-title">{month}</h2>
      <ul className="card list">
        {items.map((phrase) => (
          <li key={phrase.id} className="row">
            <Link className="row-link" to={{ pathname: `/browse/phrases/${phrase.id}`, search }} state={{ list }}>
              <span className="row-date">{formatDate(phrase.date)}</span>
              <span className="row-title" lang="en">
                {phrase.phrase}
              </span>
              {filter.favOnly && <FavTags phrase={phrase} kind={filter.kind} />}
            </Link>
            <Star type="phrase" id={phrase.id} label={`片語 ${phrase.phrase}`} />
          </li>
        ))}
      </ul>
    </section>
  ))
}

function FavTags({ phrase, kind }) {
  const { isFav } = useFavorites()
  return (
    <span className="tags">
      {favItems(phrase, kind, isFav).map((item) => (
        <span key={item} className="tag">
          {item === 'phrase' ? '★片語' : `★例句 ${phrase.examples.findIndex((e) => e.id === item) + 1}`}
        </span>
      ))}
    </span>
  )
}

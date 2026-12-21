import phrasesData from '../data/phrases.json'
import readingsData from '../data/readings.json'

const byDate = (a, b) => a.date.localeCompare(b.date)

export const phrases = [...phrasesData].sort(byDate)
export const readings = [...readingsData].sort(byDate)

export const formatDate = (date) => date.replaceAll('-', '/')

export function formatMonth(date) {
  const [year, month] = date.split('-')
  return `${year} 年 ${Number(month)} 月`
}

export const FAV_KINDS = [
  { value: 'both', label: '片語＋例句' },
  { value: 'phrase', label: '只看片語' },
  { value: 'example', label: '只看例句' },
]

// 從網址參數讀取目前的篩選：?view=fav&kind=phrase
export function readFilter(searchParams) {
  const kind = searchParams.get('kind')
  return {
    favOnly: searchParams.get('view') === 'fav',
    kind: FAV_KINDS.some((k) => k.value === kind) ? kind : 'both',
  }
}

// 列出這個片語符合下拉選項的收藏：'phrase' 代表片語本身，其餘是例句 ID
export function favItems(phrase, kind, isFav) {
  const items = []
  if (kind !== 'example' && isFav('phrase', phrase.id)) items.push('phrase')
  if (kind !== 'phrase') {
    for (const example of phrase.examples) {
      if (isFav('example', example.id)) items.push(example.id)
    }
  }
  return items
}

// 目前篩選下的清單：[{ id, items }]，「全部」時 items 包含所有項目
export function buildPhraseList({ favOnly, kind }, isFav) {
  return phrases
    .map((p) => ({
      id: p.id,
      items: favOnly ? favItems(p, kind, isFav) : ['phrase', ...p.examples.map((e) => e.id)],
    }))
    .filter((entry) => entry.items.length > 0)
}

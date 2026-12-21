import { phrases, readings } from './browse.js'
import { TYPE_ORDER } from './distribute.js'
import { shuffle } from './shuffle.js'

export const TYPE_LABELS = { phrase: '片語', example: '例句', question: '閱讀' }

export const phraseById = new Map(phrases.map((p) => [p.id, p]))

// 例句附上所屬片語，閱讀題附上所屬故事
export const exampleById = new Map(
  phrases.flatMap((phrase) => phrase.examples.map((example) => [example.id, { ...example, phrase }])),
)
export const questionById = new Map(
  readings.flatMap((story) => story.questions.map((question) => [question.id, { ...question, story }])),
)

const ALL_IDS = {
  phrase: [...phraseById.keys()],
  example: [...exampleById.keys()],
  question: [...questionById.keys()],
}

// 某個範圍可以出題的 ID
export function getPool(type, favOnly, isFav) {
  return favOnly ? ALL_IDS[type].filter((id) => isFav(type, id)) : ALL_IDS[type]
}

// 依 片語 → 例句 → 閱讀 排好，每個範圍內隨機排序；閱讀題的選項順序也打亂
// items：[{ type, id }]
export function buildCards(items) {
  return TYPE_ORDER.flatMap((type) =>
    shuffle(items.filter((item) => item.type === type)).map(({ id }) =>
      type === 'question'
        ? { type, id, optionOrder: shuffle(questionById.get(id).options.map((_, i) => i)) }
        : { type, id },
    ),
  )
}

// 從題庫隨機抽題。counts：各範圍題數，pools：各範圍可出題的 ID
export function pickCards(counts, pools) {
  return buildCards(
    Object.entries(counts).flatMap(([type, count]) =>
      shuffle(pools[type])
        .slice(0, count)
        .map((id) => ({ type, id })),
    ),
  )
}

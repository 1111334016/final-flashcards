import { describe, expect, it } from 'vitest'
import { getPool, pickCards, questionById } from './quiz.js'

const pools = Object.fromEntries(
  ['phrase', 'example', 'question'].map((type) => [type, getPool(type, false, () => false)]),
)

describe('出題', () => {
  it('題庫數量正確', () => {
    expect(pools.phrase).toHaveLength(42)
    expect(pools.example).toHaveLength(84)
    expect(pools.question).toHaveLength(36)
  })

  it('依 片語 → 例句 → 閱讀 排列，不重複', () => {
    const cards = pickCards({ question: 6, phrase: 7, example: 7 }, pools)
    expect(cards.map((c) => c.type)).toEqual([
      ...Array(7).fill('phrase'),
      ...Array(7).fill('example'),
      ...Array(6).fill('question'),
    ])
    expect(new Set(cards.map((c) => c.id)).size).toBe(20)
  })

  it('選項打亂後仍包含全部選項，且每次順序會不同', () => {
    const orders = new Set()
    for (let i = 0; i < 50; i++) {
      const [card] = pickCards({ question: 1 }, { question: ['s03-q4'] })
      expect([...card.optionOrder].sort()).toEqual(questionById.get(card.id).options.map((_, k) => k))
      orders.add(card.optionOrder.join())
    }
    expect(orders.size).toBeGreaterThan(1)
  })

  it('只考收藏時，只從收藏的題目出題', () => {
    expect(getPool('example', true, (type, id) => type === 'example' && id === 'p01-e2')).toEqual(['p01-e2'])
  })
})

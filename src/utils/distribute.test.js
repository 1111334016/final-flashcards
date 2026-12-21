import { describe, expect, it } from 'vitest'
import { distribute } from './distribute.js'

const ALL = { phrase: 42, example: 84, question: 36 }
const sum = (counts) => Object.values(counts).reduce((a, b) => a + b, 0)

describe('distribute', () => {
  it('三個都勾，20 題分成 7／7／6', () => {
    expect(distribute(20, ALL)).toEqual({ phrase: 7, example: 7, question: 6 })
  })

  it('勾兩個各 50%，餘數相同時前面的優先', () => {
    expect(distribute(20, { phrase: 42, question: 36 })).toEqual({ phrase: 10, question: 10 })
    expect(distribute(21, { example: 84, question: 36 })).toEqual({ example: 11, question: 10 })
  })

  it('只勾一個就全部給它', () => {
    expect(distribute(20, { question: 36 })).toEqual({ question: 20 })
  })

  it('題數很少時也剛好等於總題數', () => {
    expect(distribute(1, ALL)).toEqual({ phrase: 1, example: 0, question: 0 })
    expect(distribute(2, ALL)).toEqual({ phrase: 1, example: 1, question: 0 })
  })

  it('題目不夠時，依 片語 → 例句 → 閱讀 補給其他範圍', () => {
    expect(distribute(20, { phrase: 42, example: 84, question: 2 })).toEqual({ phrase: 11, example: 7, question: 2 })
    expect(distribute(20, { phrase: 3, example: 84, question: 36 })).toEqual({ phrase: 3, example: 11, question: 6 })
  })

  it('補題的範圍也不夠時，繼續補給下一個', () => {
    expect(distribute(20, { phrase: 8, example: 9, question: 3 })).toEqual({ phrase: 8, example: 9, question: 3 })
    expect(distribute(20, { phrase: 1, example: 8, question: 36 })).toEqual({ phrase: 1, example: 8, question: 11 })
  })

  it('超過可用總和時，改成總和', () => {
    expect(distribute(999, ALL)).toEqual(ALL)
  })

  it('任何題數的總和都正確，且不超過可用題數', () => {
    for (const available of [ALL, { phrase: 5, example: 0, question: 9 }, { phrase: 42, example: 3 }]) {
      for (let total = 0; total <= sum(available); total++) {
        const counts = distribute(total, available)
        expect(sum(counts)).toBe(total)
        for (const type in counts) expect(counts[type]).toBeLessThanOrEqual(available[type])
      }
    }
  })
})

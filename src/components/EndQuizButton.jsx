import { useState } from 'react'
import { useQuiz } from '../contexts/QuizContext.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'

export default function EndQuizButton() {
  const { end } = useQuiz()
  const [confirming, setConfirming] = useState(false)
  return (
    <>
      <button type="button" className="text-button" onClick={() => setConfirming(true)}>
        結束
      </button>
      {confirming && (
        <ConfirmDialog
          message="確定要結束嗎？這次的作答不會保存"
          confirmLabel="結束"
          onConfirm={end}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}

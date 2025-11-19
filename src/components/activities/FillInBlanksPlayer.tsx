"use client"

import { useState, useEffect } from "react"

type Blank = {
  id: string
  answer: string
  hint?: string
}

type FillInBlanksContent = {
  text: string // Text with {{blank_id}} placeholders
  blanks: Blank[]
  showWordBank: boolean
}

type Props = {
  content: FillInBlanksContent
  activityId: string
}

export default function FillInBlanksPlayer({ content, activityId }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [showHints, setShowHints] = useState<Record<string, boolean>>({})
  const [isComplete, setIsComplete] = useState(false)
  const [shuffledWordBank, setShuffledWordBank] = useState<string[]>([])

  // Shuffle word bank on mount
  useEffect(() => {
    if (content.showWordBank) {
      const words = content.blanks.map(b => b.answer)
      setShuffledWordBank(words.sort(() => Math.random() - 0.5))
    }
  }, [content.blanks, content.showWordBank])

  const getScore = () => {
    return content.blanks.filter(
      blank => answers[blank.id]?.toLowerCase().trim() === blank.answer.toLowerCase().trim()
    ).length
  }

  const handleInputChange = (blankId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [blankId]: value }))
  }

  const handleWordBankClick = (word: string) => {
    // Find first empty blank and fill it
    const emptyBlank = content.blanks.find(blank => !answers[blank.id])
    if (emptyBlank) {
      setAnswers(prev => ({ ...prev, [emptyBlank.id]: word }))
    }
  }

  const handleSubmit = () => {
    setIsSubmitted(true)
  }

  const handleFinish = async () => {
    setIsComplete(true)
    try {
      await fetch(`/api/activities/${activityId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: getScore(),
          totalQuestions: content.blanks.length,
        }),
      })
    } catch (error) {
      console.error("Failed to track completion:", error)
    }
  }

  const handleRestart = () => {
    setAnswers({})
    setIsSubmitted(false)
    setShowHints({})
    setIsComplete(false)
  }

  const toggleHint = (blankId: string) => {
    setShowHints(prev => ({ ...prev, [blankId]: !prev[blankId] }))
  }

  // Parse text and render with input fields
  const renderText = () => {
    const parts = content.text.split(/(\{\{[^}]+\}\})/g)

    return parts.map((part, index) => {
      const match = part.match(/\{\{([^}]+)\}\}/)
      if (match) {
        const blankId = match[1]
        const blank = content.blanks.find(b => b.id === blankId)
        if (!blank) return null

        const userAnswer = answers[blankId] || ""
        const isCorrect = userAnswer.toLowerCase().trim() === blank.answer.toLowerCase().trim()

        return (
          <span key={index} className="inline-block mx-1 align-middle">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => handleInputChange(blankId, e.target.value)}
              disabled={isSubmitted}
              placeholder="..."
              className={`w-32 px-3 py-2 rounded-lg border-2 text-center font-medium transition-all ${
                isSubmitted
                  ? isCorrect
                    ? "border-green-500 bg-green-500/20 text-white"
                    : "border-red-500 bg-red-500/20 text-white"
                  : "border-[#346534] bg-[#112111] text-white focus:border-primary focus:outline-none"
              }`}
            />
            {isSubmitted && !isCorrect && (
              <span className="block text-xs text-green-400 mt-1 text-center">
                {blank.answer}
              </span>
            )}
            {!isSubmitted && blank.hint && (
              <button
                onClick={() => toggleHint(blankId)}
                className="ml-1 text-primary hover:text-primary/80"
              >
                <span className="material-symbols-outlined text-sm">help</span>
              </button>
            )}
            {showHints[blankId] && blank.hint && (
              <span className="block text-xs text-white/60 mt-1 text-center">
                Hint: {blank.hint}
              </span>
            )}
          </span>
        )
      }
      return <span key={index}>{part}</span>
    })
  }

  if (isComplete) {
    const score = getScore()
    const total = content.blanks.length
    const percentage = Math.round((score / total) * 100)
    const isPerfect = score === total

    return (
      <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-8 text-center">
        <div className="mb-6">
          <div className="flex items-center justify-center size-24 bg-primary rounded-2xl shadow-lg mx-auto mb-4">
            <span className="material-symbols-outlined text-[#112111] text-7xl">
              {isPerfect ? "emoji_events" : percentage >= 70 ? "thumb_up" : "fitness_center"}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
            {isPerfect ? "Perfect!" : percentage >= 70 ? "Great Job!" : "Keep Practicing!"}
          </h2>
        </div>

        <div className="bg-[#112111] border border-[#346534] rounded-xl p-6 mb-6 max-w-sm mx-auto">
          <div className="text-5xl md:text-6xl font-bold text-primary mb-2">
            {score} / {total}
          </div>
          <div className="text-xl text-white/70">{percentage}% Correct</div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleRestart}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-[#112111] rounded-xl text-lg font-bold transition-transform hover:scale-105"
          >
            <span className="material-symbols-outlined text-2xl">refresh</span>
            <span>Try Again</span>
          </button>
          <a
            href="/activities"
            className="flex items-center justify-center gap-2 px-8 py-3 bg-[#244724] text-white rounded-xl text-lg font-bold border border-[#346534] transition-transform hover:scale-105"
          >
            <span className="material-symbols-outlined text-2xl">apps</span>
            <span>More Activities</span>
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <span className="material-symbols-outlined text-primary text-3xl">edit_note</span>
        <h2 className="text-xl font-bold text-white">Fill in the Blanks</h2>
      </div>

      {/* Word Bank */}
      {content.showWordBank && !isSubmitted && (
        <div className="mb-6 p-4 bg-[#112111] border border-[#346534] rounded-xl">
          <p className="text-sm font-bold text-white/80 mb-3">Word Bank:</p>
          <div className="flex flex-wrap gap-2">
            {shuffledWordBank.map((word, index) => {
              const isUsed = Object.values(answers).includes(word)
              return (
                <button
                  key={index}
                  onClick={() => handleWordBankClick(word)}
                  disabled={isUsed}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    isUsed
                      ? "bg-[#346534]/50 text-white/40 cursor-not-allowed"
                      : "bg-primary/20 text-primary border border-primary/50 hover:bg-primary/30"
                  }`}
                >
                  {word}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Text with blanks */}
      <div className="text-lg md:text-xl text-white leading-relaxed mb-8">
        {renderText()}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        {!isSubmitted ? (
          <button
            onClick={handleSubmit}
            disabled={Object.keys(answers).length < content.blanks.length}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-[#112111] rounded-xl text-lg font-bold transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <span className="material-symbols-outlined text-2xl">check</span>
            <span>Check Answers</span>
          </button>
        ) : (
          <button
            onClick={handleFinish}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-[#112111] rounded-xl text-lg font-bold transition-transform hover:scale-105"
          >
            <span>See Results</span>
            <span className="material-symbols-outlined text-2xl">emoji_events</span>
          </button>
        )}
      </div>
    </div>
  )
}

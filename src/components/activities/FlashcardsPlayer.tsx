"use client"

import { useState } from "react"

type Flashcard = {
  id: string
  front: string
  back: string
}

type FlashcardsContent = {
  cards: Flashcard[]
  frontLabel?: string
  backLabel?: string
}

type Props = {
  content: FlashcardsContent
  activityId: string
}

export default function FlashcardsPlayer({ content, activityId }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [knownCards, setKnownCards] = useState<Set<string>>(new Set())
  const [learningCards, setLearningCards] = useState<Set<string>>(new Set())
  const [isComplete, setIsComplete] = useState(false)

  const currentCard = content.cards[currentIndex]
  const totalCards = content.cards.length

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
  }

  const handleKnow = () => {
    setKnownCards(prev => new Set([...prev, currentCard.id]))
    learningCards.delete(currentCard.id)
    setLearningCards(new Set(learningCards))
    nextCard()
  }

  const handleLearning = () => {
    setLearningCards(prev => new Set([...prev, currentCard.id]))
    knownCards.delete(currentCard.id)
    setKnownCards(new Set(knownCards))
    nextCard()
  }

  const nextCard = () => {
    setIsFlipped(false)
    if (currentIndex < totalCards - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      handleComplete()
    }
  }

  const prevCard = () => {
    if (currentIndex > 0) {
      setIsFlipped(false)
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleComplete = async () => {
    setIsComplete(true)
    try {
      await fetch(`/api/activities/${activityId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: knownCards.size,
          totalQuestions: totalCards,
        }),
      })
    } catch (error) {
      console.error("Failed to track completion:", error)
    }
  }

  const handleRestart = () => {
    setCurrentIndex(0)
    setIsFlipped(false)
    setKnownCards(new Set())
    setLearningCards(new Set())
    setIsComplete(false)
  }

  const handleStudyLearning = () => {
    // Restart with only learning cards
    // For simplicity, just restart all for now
    handleRestart()
  }

  if (isComplete) {
    const knownCount = knownCards.size
    const learningCount = learningCards.size
    const percentage = Math.round((knownCount / totalCards) * 100)

    return (
      <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-8 text-center">
        <div className="mb-6">
          <div className="flex items-center justify-center size-24 bg-primary rounded-2xl shadow-lg mx-auto mb-4">
            <span className="material-symbols-outlined text-[#112111] text-7xl">
              {percentage >= 80 ? "emoji_events" : percentage >= 50 ? "thumb_up" : "school"}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Session Complete!
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 max-w-md mx-auto">
          <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-4">
            <div className="text-3xl font-bold text-green-400 mb-1">{knownCount}</div>
            <div className="text-sm text-green-400/80">Know it!</div>
          </div>
          <div className="bg-orange-500/20 border border-orange-500/50 rounded-xl p-4">
            <div className="text-3xl font-bold text-orange-400 mb-1">{learningCount}</div>
            <div className="text-sm text-orange-400/80">Still Learning</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {learningCount > 0 && (
            <button
              onClick={handleStudyLearning}
              className="flex items-center justify-center gap-2 px-8 py-3 bg-orange-500 text-white rounded-xl text-lg font-bold transition-transform hover:scale-105"
            >
              <span className="material-symbols-outlined text-2xl">replay</span>
              <span>Review Learning Cards</span>
            </button>
          )}
          <button
            onClick={handleRestart}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-[#112111] rounded-xl text-lg font-bold transition-transform hover:scale-105"
          >
            <span className="material-symbols-outlined text-2xl">refresh</span>
            <span>Start Over</span>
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
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary text-3xl">style</span>
          <h2 className="text-xl font-bold text-white">Flashcards</h2>
        </div>
        <span className="text-sm font-bold text-white">
          {currentIndex + 1} / {totalCards}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-[#112111] border border-[#346534] rounded-full h-3 overflow-hidden mb-6">
        <div
          className="bg-primary h-3 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / totalCards) * 100}%` }}
        />
      </div>

      {/* Stats */}
      <div className="flex justify-center gap-4 mb-6">
        <div className="flex items-center gap-2 text-green-400">
          <span className="material-symbols-outlined text-xl">check_circle</span>
          <span className="font-bold">{knownCards.size}</span>
        </div>
        <div className="flex items-center gap-2 text-orange-400">
          <span className="material-symbols-outlined text-xl">pending</span>
          <span className="font-bold">{learningCards.size}</span>
        </div>
      </div>

      {/* Flashcard */}
      <div
        onClick={handleFlip}
        className="relative cursor-pointer mb-6 perspective-1000"
      >
        <div
          className={`relative w-full min-h-[250px] md:min-h-[300px] transition-transform duration-500 transform-style-preserve-3d ${
            isFlipped ? "rotate-y-180" : ""
          }`}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden">
            <div className="h-full bg-[#112111] border-2 border-[#346534] rounded-xl p-8 flex flex-col items-center justify-center">
              {content.frontLabel && (
                <p className="text-sm font-bold text-white/60 mb-4">{content.frontLabel}</p>
              )}
              <p className="text-2xl md:text-3xl font-bold text-white text-center">
                {currentCard.front}
              </p>
              <p className="text-sm text-white/40 mt-6">Tap to flip</p>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden rotate-y-180">
            <div className="h-full bg-primary/10 border-2 border-primary rounded-xl p-8 flex flex-col items-center justify-center">
              {content.backLabel && (
                <p className="text-sm font-bold text-primary/60 mb-4">{content.backLabel}</p>
              )}
              <p className="text-2xl md:text-3xl font-bold text-white text-center">
                {currentCard.back}
              </p>
              <p className="text-sm text-white/40 mt-6">Tap to flip back</p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-3">
        <button
          onClick={prevCard}
          disabled={currentIndex === 0}
          className="flex items-center justify-center p-3 bg-[#112111] text-white rounded-xl border border-[#346534] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#244724] transition-colors"
        >
          <span className="material-symbols-outlined text-2xl">arrow_back</span>
        </button>

        <button
          onClick={handleLearning}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-orange-500/20 text-orange-400 rounded-xl font-bold border border-orange-500/50 hover:bg-orange-500/30 transition-colors"
        >
          <span className="material-symbols-outlined text-2xl">close</span>
          <span>Still Learning</span>
        </button>

        <button
          onClick={handleKnow}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-green-500/20 text-green-400 rounded-xl font-bold border border-green-500/50 hover:bg-green-500/30 transition-colors"
        >
          <span className="material-symbols-outlined text-2xl">check</span>
          <span>Know it!</span>
        </button>
      </div>
    </div>
  )
}

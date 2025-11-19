"use client"

import { useState, useEffect } from "react"

type MatchPair = {
  id: string
  left: string
  right: string
}

type MatchingContent = {
  pairs: MatchPair[]
  leftLabel?: string
  rightLabel?: string
}

type Props = {
  content: MatchingContent
  activityId: string
}

export default function MatchingPlayer({ content, activityId }: Props) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  const [matches, setMatches] = useState<Record<string, string>>({})
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null)
  const [isComplete, setIsComplete] = useState(false)
  const [shuffledRight, setShuffledRight] = useState<MatchPair[]>([])

  // Shuffle right side on mount
  useEffect(() => {
    setShuffledRight([...content.pairs].sort(() => Math.random() - 0.5))
  }, [content.pairs])

  const handleLeftClick = (pairId: string) => {
    if (matches[pairId]) return // Already matched
    setSelectedLeft(pairId)
    setWrongPair(null)
  }

  const handleRightClick = (pairId: string) => {
    if (!selectedLeft) return
    if (Object.values(matches).includes(pairId)) return // Already matched

    if (selectedLeft === pairId) {
      // Correct match!
      const newMatches = { ...matches, [selectedLeft]: pairId }
      setMatches(newMatches)
      setSelectedLeft(null)

      // Check if all matched
      if (Object.keys(newMatches).length === content.pairs.length) {
        handleComplete()
      }
    } else {
      // Wrong match
      setWrongPair({ left: selectedLeft, right: pairId })
      setTimeout(() => {
        setWrongPair(null)
        setSelectedLeft(null)
      }, 800)
    }
  }

  const handleComplete = async () => {
    setIsComplete(true)
    try {
      await fetch(`/api/activities/${activityId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: content.pairs.length,
          totalQuestions: content.pairs.length,
        }),
      })
    } catch (error) {
      console.error("Failed to track completion:", error)
    }
  }

  const handleRestart = () => {
    setSelectedLeft(null)
    setMatches({})
    setWrongPair(null)
    setIsComplete(false)
    setShuffledRight([...content.pairs].sort(() => Math.random() - 0.5))
  }

  if (isComplete) {
    return (
      <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-8 text-center">
        <div className="mb-6">
          <div className="flex items-center justify-center size-24 bg-primary rounded-2xl shadow-lg mx-auto mb-4">
            <span className="material-symbols-outlined text-[#112111] text-7xl">
              emoji_events
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Perfect Match!
          </h2>
          <p className="text-white/70 text-lg">
            You matched all {content.pairs.length} pairs correctly!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleRestart}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-[#112111] rounded-xl text-lg font-bold transition-transform hover:scale-105"
          >
            <span className="material-symbols-outlined text-2xl">refresh</span>
            <span>Play Again</span>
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
          <span className="material-symbols-outlined text-primary text-3xl">compare_arrows</span>
          <h2 className="text-xl font-bold text-white">Match the Pairs</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-xl">check_circle</span>
          <span className="text-sm font-bold text-white">
            {Object.keys(matches).length} / {content.pairs.length}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-[#112111] border border-[#346534] rounded-full h-3 overflow-hidden mb-6">
        <div
          className="bg-primary h-3 rounded-full transition-all duration-300"
          style={{ width: `${(Object.keys(matches).length / content.pairs.length) * 100}%` }}
        />
      </div>

      {/* Matching columns */}
      <div className="grid grid-cols-2 gap-4 md:gap-8">
        {/* Left column */}
        <div>
          {content.leftLabel && (
            <p className="text-sm font-bold text-white/60 mb-3 text-center">{content.leftLabel}</p>
          )}
          <div className="space-y-3">
            {content.pairs.map((pair) => {
              const isMatched = matches[pair.id]
              const isSelected = selectedLeft === pair.id
              const isWrong = wrongPair?.left === pair.id

              return (
                <button
                  key={pair.id}
                  onClick={() => handleLeftClick(pair.id)}
                  disabled={!!isMatched}
                  className={`w-full p-4 rounded-xl border-2 font-medium transition-all text-left ${
                    isMatched
                      ? "border-green-500 bg-green-500/20 text-white/60 cursor-default"
                      : isWrong
                      ? "border-red-500 bg-red-500/20 text-white animate-shake"
                      : isSelected
                      ? "border-primary bg-primary/20 text-white scale-105"
                      : "border-[#346534] bg-[#112111] text-white hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span>{pair.left}</span>
                    {isMatched && (
                      <span className="material-symbols-outlined text-green-400 text-xl">
                        check_circle
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right column */}
        <div>
          {content.rightLabel && (
            <p className="text-sm font-bold text-white/60 mb-3 text-center">{content.rightLabel}</p>
          )}
          <div className="space-y-3">
            {shuffledRight.map((pair) => {
              const isMatched = Object.values(matches).includes(pair.id)
              const isWrong = wrongPair?.right === pair.id

              return (
                <button
                  key={pair.id}
                  onClick={() => handleRightClick(pair.id)}
                  disabled={isMatched || !selectedLeft}
                  className={`w-full p-4 rounded-xl border-2 font-medium transition-all text-left ${
                    isMatched
                      ? "border-green-500 bg-green-500/20 text-white/60 cursor-default"
                      : isWrong
                      ? "border-red-500 bg-red-500/20 text-white animate-shake"
                      : selectedLeft
                      ? "border-[#346534] bg-[#112111] text-white hover:border-primary/50 cursor-pointer"
                      : "border-[#346534] bg-[#112111] text-white/60 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span>{pair.right}</span>
                    {isMatched && (
                      <span className="material-symbols-outlined text-green-400 text-xl">
                        check_circle
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Instructions */}
      <p className="text-center text-white/60 text-sm mt-6">
        Click an item on the left, then click its match on the right
      </p>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"

type ScrambleWord = {
  id: string
  word: string
  hint?: string
}

type WordScrambleContent = {
  words: ScrambleWord[]
}

type Props = {
  content: WordScrambleContent
  activityId: string
}

export default function WordScramblePlayer({ content, activityId }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([])
  const [selectedLetters, setSelectedLetters] = useState<number[]>([])
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  const currentWord = content.words[currentIndex]
  const totalWords = content.words.length

  // Scramble letters when word changes
  useEffect(() => {
    if (currentWord) {
      const letters = currentWord.word.toUpperCase().split("")
      // Fisher-Yates shuffle
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[letters[i], letters[j]] = [letters[j], letters[i]]
      }
      setScrambledLetters(letters)
      setSelectedLetters([])
      setIsCorrect(null)
      setShowHint(false)
    }
  }, [currentIndex, currentWord])

  const handleLetterClick = (index: number) => {
    if (selectedLetters.includes(index)) {
      // Deselect letter
      setSelectedLetters(selectedLetters.filter(i => i !== index))
    } else {
      // Select letter
      const newSelected = [...selectedLetters, index]
      setSelectedLetters(newSelected)

      // Check if word is complete
      if (newSelected.length === scrambledLetters.length) {
        const attempt = newSelected.map(i => scrambledLetters[i]).join("")
        const correct = attempt === currentWord.word.toUpperCase()
        setIsCorrect(correct)
        if (correct) {
          setScore(score + 1)
        }
      }
    }
  }

  const handleClear = () => {
    setSelectedLetters([])
    setIsCorrect(null)
  }

  const handleNext = () => {
    if (currentIndex < totalWords - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = async () => {
    setIsComplete(true)
    try {
      await fetch(`/api/activities/${activityId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score,
          totalQuestions: totalWords,
        }),
      })
    } catch (error) {
      console.error("Failed to track completion:", error)
    }
  }

  const handleRestart = () => {
    setCurrentIndex(0)
    setScore(0)
    setIsComplete(false)
  }

  if (isComplete) {
    const percentage = Math.round((score / totalWords) * 100)
    const isPerfect = score === totalWords

    return (
      <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-8 text-center">
        <div className="mb-6">
          <div className="flex items-center justify-center size-24 bg-primary rounded-2xl shadow-lg mx-auto mb-4">
            <span className="material-symbols-outlined text-[#112111] text-7xl">
              {isPerfect ? "emoji_events" : percentage >= 70 ? "thumb_up" : "fitness_center"}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
            {isPerfect ? "Amazing!" : percentage >= 70 ? "Great Work!" : "Keep Practicing!"}
          </h2>
        </div>

        <div className="bg-[#112111] border border-[#346534] rounded-xl p-6 mb-6 max-w-sm mx-auto">
          <div className="text-5xl md:text-6xl font-bold text-primary mb-2">
            {score} / {totalWords}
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

  // Build current attempt string
  const currentAttempt = selectedLetters.map(i => scrambledLetters[i]).join("")

  return (
    <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary text-3xl">shuffle</span>
          <h2 className="text-xl font-bold text-white">Word Scramble</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-xl">star</span>
          <span className="text-sm font-bold text-white">
            {score} / {totalWords}
          </span>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-bold text-white/80">
            Word {currentIndex + 1} of {totalWords}
          </span>
        </div>
        <div className="w-full bg-[#112111] border border-[#346534] rounded-full h-3 overflow-hidden">
          <div
            className="bg-primary h-3 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / totalWords) * 100}%` }}
          />
        </div>
      </div>

      {/* Current attempt display */}
      <div className="mb-6">
        <div className={`min-h-[60px] flex items-center justify-center gap-2 p-4 rounded-xl border-2 ${
          isCorrect === true
            ? "border-green-500 bg-green-500/20"
            : isCorrect === false
            ? "border-red-500 bg-red-500/20"
            : "border-[#346534] bg-[#112111]"
        }`}>
          {selectedLetters.length > 0 ? (
            <span className="text-3xl md:text-4xl font-bold text-white tracking-widest">
              {currentAttempt}
            </span>
          ) : (
            <span className="text-white/40">Tap letters below</span>
          )}
          {isCorrect === true && (
            <span className="material-symbols-outlined text-green-400 text-3xl ml-2">
              check_circle
            </span>
          )}
          {isCorrect === false && (
            <span className="material-symbols-outlined text-red-400 text-3xl ml-2">
              cancel
            </span>
          )}
        </div>
      </div>

      {/* Scrambled letters */}
      <div className="flex flex-wrap justify-center gap-3 mb-6">
        {scrambledLetters.map((letter, index) => {
          const isSelected = selectedLetters.includes(index)
          return (
            <button
              key={index}
              onClick={() => handleLetterClick(index)}
              disabled={isCorrect === true}
              className={`w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-xl text-xl md:text-2xl font-bold transition-all ${
                isSelected
                  ? "bg-primary text-[#112111] scale-90"
                  : "bg-[#112111] text-white border-2 border-[#346534] hover:border-primary hover:scale-105"
              } ${isCorrect === true ? "cursor-default" : "cursor-pointer"}`}
            >
              {letter}
            </button>
          )
        })}
      </div>

      {/* Hint */}
      {currentWord.hint && (
        <div className="mb-6 text-center">
          {showHint ? (
            <p className="text-white/70">
              <span className="font-bold">Hint:</span> {currentWord.hint}
            </p>
          ) : (
            <button
              onClick={() => setShowHint(true)}
              className="text-primary hover:text-primary/80 text-sm"
            >
              <span className="material-symbols-outlined text-sm align-middle mr-1">help</span>
              Show hint
            </button>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-center gap-3">
        {isCorrect !== true && (
          <button
            onClick={handleClear}
            disabled={selectedLetters.length === 0}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-[#112111] text-white rounded-xl font-bold border border-[#346534] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#244724] transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">backspace</span>
            <span>Clear</span>
          </button>
        )}

        {isCorrect === false && (
          <button
            onClick={handleClear}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-orange-500/20 text-orange-400 rounded-xl font-bold border border-orange-500/50 hover:bg-orange-500/30 transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">refresh</span>
            <span>Try Again</span>
          </button>
        )}

        {isCorrect === true && (
          <button
            onClick={handleNext}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-[#112111] rounded-xl text-lg font-bold transition-transform hover:scale-105"
          >
            <span>{currentIndex < totalWords - 1 ? "Next Word" : "See Results"}</span>
            <span className="material-symbols-outlined text-2xl">
              {currentIndex < totalWords - 1 ? "arrow_forward" : "emoji_events"}
            </span>
          </button>
        )}

        {isCorrect === false && (
          <button
            onClick={handleNext}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-[#346534] text-white rounded-xl font-bold hover:bg-[#244724] transition-colors"
          >
            <span>Skip</span>
            <span className="material-symbols-outlined text-xl">skip_next</span>
          </button>
        )}
      </div>

      {/* Show correct answer if wrong */}
      {isCorrect === false && (
        <p className="text-center text-green-400 mt-4">
          The word was: <span className="font-bold">{currentWord.word.toUpperCase()}</span>
        </p>
      )}
    </div>
  )
}

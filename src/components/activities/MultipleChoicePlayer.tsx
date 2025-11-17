"use client"

import { useState } from "react"

type Question = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

type MultipleChoiceContent = {
  questions: Question[]
}

type Props = {
  content: MultipleChoiceContent
  activityId: string
}

export default function MultipleChoicePlayer({ content, activityId }: Props) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  const currentQuestion = content.questions[currentQuestionIndex]
  const totalQuestions = content.questions.length
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer

  const handleSelectAnswer = (index: number) => {
    if (!isAnswered) {
      setSelectedAnswer(index)
    }
  }

  const handleSubmit = () => {
    if (selectedAnswer === null) return

    setIsAnswered(true)

    if (isCorrect) {
      setScore(score + 1)
    }
  }

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setIsAnswered(false)
    } else {
      setIsComplete(true)
      // Track completion
      trackCompletion()
    }
  }

  const handleRestart = () => {
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setIsAnswered(false)
    setScore(0)
    setIsComplete(false)
  }

  const trackCompletion = async () => {
    try {
      await fetch(`/api/activities/${activityId}/complete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          score,
          totalQuestions,
        }),
      })
    } catch (error) {
      // Silent fail - analytics not critical
      console.error("Failed to track completion:", error)
    }
  }

  if (isComplete) {
    const percentage = Math.round((score / totalQuestions) * 100)
    const isPerfect = score === totalQuestions

    return (
      <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-8 text-center">
        <div className="mb-6">
          <div className="flex items-center justify-center size-24 bg-primary rounded-2xl shadow-lg mx-auto mb-4">
            <span className="material-symbols-outlined text-[#112111] text-7xl">
              {isPerfect ? "emoji_events" : percentage >= 70 ? "thumb_up" : "fitness_center"}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
            {isPerfect ? "Perfect Score!" : percentage >= 70 ? "Great Job!" : "Keep Practicing!"}
          </h2>
          <p className="text-white/70 text-lg">
            {isPerfect
              ? "You're amazing! Every answer was correct!"
              : percentage >= 70
              ? "Nice work! You're getting the hang of this!"
              : "Don't give up! Practice makes perfect!"}
          </p>
        </div>

        <div className="bg-[#112111] border border-[#346534] rounded-xl p-6 mb-6 max-w-sm mx-auto">
          <div className="text-5xl md:text-6xl font-bold text-primary mb-2">
            {score} / {totalQuestions}
          </div>
          <div className="text-xl text-white/70">{percentage}% Correct</div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleRestart}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-[#112111] rounded-xl text-lg font-bold leading-normal tracking-[0.015em] transition-transform hover:scale-105 active:scale-100"
          >
            <span className="material-symbols-outlined text-2xl">refresh</span>
            <span>Try Again</span>
          </button>
          <a
            href="/activities"
            className="flex items-center justify-center gap-2 px-8 py-3 bg-[#244724] text-white rounded-xl text-lg font-bold leading-normal tracking-[0.015em] transition-transform hover:scale-105 active:scale-100 border border-[#346534]"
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
      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-bold text-white/80">
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </span>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-xl">star</span>
            <span className="text-sm font-bold text-white">
              Score: {score} / {totalQuestions}
            </span>
          </div>
        </div>
        <div className="w-full bg-[#112111] border border-[#346534] rounded-full h-3 overflow-hidden">
          <div
            className="bg-primary h-3 rounded-full transition-all duration-300"
            style={{
              width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="mb-8">
        <div className="flex items-start gap-3 mb-6">
          <span className="material-symbols-outlined text-primary text-3xl flex-shrink-0">
            help_center
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight">
            {currentQuestion.question}
          </h2>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === index
            const isCorrectAnswer = index === currentQuestion.correctAnswer
            const showCorrect = isAnswered && isCorrectAnswer
            const showIncorrect = isAnswered && isSelected && !isCorrect

            return (
              <button
                key={index}
                onClick={() => handleSelectAnswer(index)}
                disabled={isAnswered}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all font-medium ${
                  showCorrect
                    ? "border-green-500 bg-green-500/20 text-white"
                    : showIncorrect
                    ? "border-red-500 bg-red-500/20 text-white"
                    : isSelected
                    ? "border-primary bg-primary/20 text-white"
                    : "border-[#346534] bg-[#112111] text-white/90 hover:border-primary/50 hover:bg-[#244724]/50"
                } ${isAnswered ? "cursor-default" : "cursor-pointer"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex-1">{option}</span>
                  {showCorrect && (
                    <span className="material-symbols-outlined text-green-400 flex-shrink-0 text-3xl">
                      check_circle
                    </span>
                  )}
                  {showIncorrect && (
                    <span className="material-symbols-outlined text-red-400 flex-shrink-0 text-3xl">
                      cancel
                    </span>
                  )}
                  {!isAnswered && isSelected && (
                    <span className="material-symbols-outlined text-primary flex-shrink-0 text-2xl">
                      radio_button_checked
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Explanation */}
      {isAnswered && currentQuestion.explanation && (
        <div
          className={`mb-6 p-4 rounded-xl border ${
            isCorrect
              ? "bg-green-500/10 border-green-500/30"
              : "bg-blue-500/10 border-blue-500/30"
          }`}
        >
          <div className="flex items-start gap-2 mb-2">
            <span className="material-symbols-outlined text-white text-xl">lightbulb</span>
            <p className="text-sm font-bold text-white">Explanation:</p>
          </div>
          <p className="text-white/80 ml-7">{currentQuestion.explanation}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        {!isAnswered ? (
          <button
            onClick={handleSubmit}
            disabled={selectedAnswer === null}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-[#112111] rounded-xl text-lg font-bold leading-normal tracking-[0.015em] transition-transform hover:scale-105 active:scale-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <span className="material-symbols-outlined text-2xl">check</span>
            <span>Submit Answer</span>
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-[#112111] rounded-xl text-lg font-bold leading-normal tracking-[0.015em] transition-transform hover:scale-105 active:scale-100"
          >
            <span>
              {currentQuestionIndex < totalQuestions - 1 ? "Next Question" : "See Results"}
            </span>
            <span className="material-symbols-outlined text-2xl">
              {currentQuestionIndex < totalQuestions - 1 ? "arrow_forward" : "emoji_events"}
            </span>
          </button>
        )}
      </div>
    </div>
  )
}

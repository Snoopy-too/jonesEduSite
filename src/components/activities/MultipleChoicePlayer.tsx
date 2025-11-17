"use client"

import { useState } from "react"
import { CheckCircle, XCircle, RotateCcw } from "lucide-react"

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
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <div className="mb-6">
          {isPerfect ? (
            <div className="text-6xl mb-4">🎉</div>
          ) : percentage >= 70 ? (
            <div className="text-6xl mb-4">👏</div>
          ) : (
            <div className="text-6xl mb-4">💪</div>
          )}
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {isPerfect
              ? "Perfect Score!"
              : percentage >= 70
              ? "Great Job!"
              : "Keep Practicing!"}
          </h2>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <div className="text-5xl font-bold text-blue-600 mb-2">
            {score} / {totalQuestions}
          </div>
          <div className="text-xl text-gray-600">
            {percentage}% Correct
          </div>
        </div>

        <button
          onClick={handleRestart}
          className="flex items-center justify-center gap-2 mx-auto px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <RotateCcw size={20} />
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow p-8">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </span>
          <span className="text-sm font-medium text-blue-600">
            Score: {score} / {currentQuestionIndex + (isAnswered && isCorrect ? 1 : 0)}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all"
            style={{
              width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          {currentQuestion.question}
        </h2>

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
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  showCorrect
                    ? "border-green-500 bg-green-50"
                    : showIncorrect
                    ? "border-red-500 bg-red-50"
                    : isSelected
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                } ${isAnswered ? "cursor-default" : "cursor-pointer"}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-gray-900">{option}</span>
                  {showCorrect && (
                    <CheckCircle className="text-green-600 flex-shrink-0" size={24} />
                  )}
                  {showIncorrect && (
                    <XCircle className="text-red-600 flex-shrink-0" size={24} />
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Explanation */}
      {isAnswered && currentQuestion.explanation && (
        <div className={`mb-6 p-4 rounded-lg ${
          isCorrect ? "bg-green-50 border border-green-200" : "bg-blue-50 border border-blue-200"
        }`}>
          <p className="text-sm font-medium text-gray-900 mb-1">Explanation:</p>
          <p className="text-gray-700">{currentQuestion.explanation}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        {!isAnswered ? (
          <button
            onClick={handleSubmit}
            disabled={selectedAnswer === null}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Answer
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {currentQuestionIndex < totalQuestions - 1 ? "Next Question" : "See Results"}
          </button>
        )}
      </div>
    </div>
  )
}

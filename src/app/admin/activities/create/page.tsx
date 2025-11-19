"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PlusCircle, Trash2, Save } from "lucide-react"

type ActivityType = "MULTIPLE_CHOICE" | "FILL_IN_BLANKS" | "MATCHING" | "FLASHCARDS" | "WORD_SCRAMBLE"

// Content types for each activity
type Question = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

type Blank = {
  id: string
  answer: string
  hint?: string
}

type MatchPair = {
  id: string
  left: string
  right: string
}

type Flashcard = {
  id: string
  front: string
  back: string
}

type ScrambleWord = {
  id: string
  word: string
  hint?: string
}

export default function CreateActivityPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Basic form state
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [difficulty, setDifficulty] = useState<"EASY" | "MEDIUM" | "HARD">("MEDIUM")
  const [activityType, setActivityType] = useState<ActivityType>("MULTIPLE_CHOICE")

  // Multiple Choice state
  const [questions, setQuestions] = useState<Question[]>([
    { id: crypto.randomUUID(), question: "", options: ["", "", "", ""], correctAnswer: 0, explanation: "" },
  ])

  // Fill in Blanks state
  const [fillText, setFillText] = useState("")
  const [blanks, setBlanks] = useState<Blank[]>([
    { id: "blank1", answer: "", hint: "" },
  ])
  const [showWordBank, setShowWordBank] = useState(true)

  // Matching state
  const [pairs, setPairs] = useState<MatchPair[]>([
    { id: crypto.randomUUID(), left: "", right: "" },
  ])
  const [leftLabel, setLeftLabel] = useState("")
  const [rightLabel, setRightLabel] = useState("")

  // Flashcards state
  const [cards, setCards] = useState<Flashcard[]>([
    { id: crypto.randomUUID(), front: "", back: "" },
  ])
  const [frontLabel, setFrontLabel] = useState("Term")
  const [backLabel, setBackLabel] = useState("Definition")

  // Word Scramble state
  const [words, setWords] = useState<ScrambleWord[]>([
    { id: crypto.randomUUID(), word: "", hint: "" },
  ])

  // Activity type info
  const activityTypes = [
    { type: "MULTIPLE_CHOICE" as const, name: "Multiple Choice", icon: "quiz", color: "bg-pink-400" },
    { type: "FILL_IN_BLANKS" as const, name: "Fill in Blanks", icon: "edit_note", color: "bg-blue-400" },
    { type: "MATCHING" as const, name: "Matching", icon: "compare_arrows", color: "bg-purple-400" },
    { type: "FLASHCARDS" as const, name: "Flashcards", icon: "style", color: "bg-orange-400" },
    { type: "WORD_SCRAMBLE" as const, name: "Word Scramble", icon: "shuffle", color: "bg-yellow-400" },
  ]

  // Multiple Choice handlers
  const addQuestion = () => {
    setQuestions([...questions, {
      id: crypto.randomUUID(),
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      explanation: "",
    }])
  }

  const removeQuestion = (id: string) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((q) => q.id !== id))
    }
  }

  const updateQuestion = (id: string, field: keyof Question, value: any) => {
    setQuestions(questions.map((q) => (q.id === id ? { ...q, [field]: value } : q)))
  }

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    setQuestions(questions.map((q) => {
      if (q.id === questionId) {
        const newOptions = [...q.options]
        newOptions[optionIndex] = value
        return { ...q, options: newOptions }
      }
      return q
    }))
  }

  // Fill in Blanks handlers
  const addBlank = () => {
    const newId = `blank${blanks.length + 1}`
    setBlanks([...blanks, { id: newId, answer: "", hint: "" }])
  }

  const removeBlank = (id: string) => {
    if (blanks.length > 1) {
      setBlanks(blanks.filter((b) => b.id !== id))
    }
  }

  const updateBlank = (id: string, field: keyof Blank, value: string) => {
    setBlanks(blanks.map((b) => (b.id === id ? { ...b, [field]: value } : b)))
  }

  // Matching handlers
  const addPair = () => {
    setPairs([...pairs, { id: crypto.randomUUID(), left: "", right: "" }])
  }

  const removePair = (id: string) => {
    if (pairs.length > 1) {
      setPairs(pairs.filter((p) => p.id !== id))
    }
  }

  const updatePair = (id: string, field: "left" | "right", value: string) => {
    setPairs(pairs.map((p) => (p.id === id ? { ...p, [field]: value } : p)))
  }

  // Flashcards handlers
  const addCard = () => {
    setCards([...cards, { id: crypto.randomUUID(), front: "", back: "" }])
  }

  const removeCard = (id: string) => {
    if (cards.length > 1) {
      setCards(cards.filter((c) => c.id !== id))
    }
  }

  const updateCard = (id: string, field: "front" | "back", value: string) => {
    setCards(cards.map((c) => (c.id === id ? { ...c, [field]: value } : c)))
  }

  // Word Scramble handlers
  const addWord = () => {
    setWords([...words, { id: crypto.randomUUID(), word: "", hint: "" }])
  }

  const removeWord = (id: string) => {
    if (words.length > 1) {
      setWords(words.filter((w) => w.id !== id))
    }
  }

  const updateWord = (id: string, field: keyof ScrambleWord, value: string) => {
    setWords(words.map((w) => (w.id === id ? { ...w, [field]: value } : w)))
  }

  // Build content based on activity type
  const buildContent = () => {
    switch (activityType) {
      case "MULTIPLE_CHOICE":
        return { questions }
      case "FILL_IN_BLANKS":
        return { text: fillText, blanks, showWordBank }
      case "MATCHING":
        return { pairs, leftLabel, rightLabel }
      case "FLASHCARDS":
        return { cards, frontLabel, backLabel }
      case "WORD_SCRAMBLE":
        return { words }
      default:
        return {}
    }
  }

  // Validation
  const validateContent = (): string | null => {
    switch (activityType) {
      case "MULTIPLE_CHOICE":
        const invalidQ = questions.find(q => !q.question.trim() || q.options.some(o => !o.trim()))
        if (invalidQ) return "All questions must have question text and all options filled"
        break
      case "FILL_IN_BLANKS":
        if (!fillText.trim()) return "Please enter the text with blanks"
        if (blanks.some(b => !b.answer.trim())) return "All blanks must have answers"
        if (!blanks.every(b => fillText.includes(`{{${b.id}}}`))) {
          return "Make sure to include all blank placeholders in the text (e.g., {{blank1}})"
        }
        break
      case "MATCHING":
        if (pairs.some(p => !p.left.trim() || !p.right.trim())) {
          return "All pairs must have both left and right values"
        }
        break
      case "FLASHCARDS":
        if (cards.some(c => !c.front.trim() || !c.back.trim())) {
          return "All cards must have both front and back content"
        }
        break
      case "WORD_SCRAMBLE":
        if (words.some(w => !w.word.trim())) {
          return "All words must be filled in"
        }
        break
    }
    return null
  }

  const handleSubmit = async (e: React.FormEvent, publish: boolean = false) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (!title.trim()) {
      setError("Title is required")
      setLoading(false)
      return
    }

    const validationError = validateContent()
    if (validationError) {
      setError(validationError)
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          difficulty,
          type: activityType,
          content: buildContent(),
          published: publish,
        }),
      })

      if (!response.ok) throw new Error("Failed to create activity")

      router.push("/admin/activities")
      router.refresh()
    } catch (err) {
      setError("Failed to save activity. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Activity</h1>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, false)}>
        {/* Activity Type Selection */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Activity Type</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {activityTypes.map((at) => (
              <button
                key={at.type}
                type="button"
                onClick={() => setActivityType(at.type)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  activityType === at.type
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className={`w-10 h-10 ${at.color} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                  <span className="material-symbols-outlined text-white text-xl">{at.icon}</span>
                </div>
                <p className="text-sm font-medium text-gray-700 text-center">{at.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Basic Info */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Basic Vocabulary Quiz"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Brief description of what students will practice"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
          </div>
        </div>

        {/* Multiple Choice Content */}
        {activityType === "MULTIPLE_CHOICE" && (
          <div className="space-y-4">
            {questions.map((question, qIndex) => (
              <div key={question.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Question {qIndex + 1}</h3>
                  {questions.length > 1 && (
                    <button type="button" onClick={() => removeQuestion(question.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Question Text *</label>
                    <input
                      type="text"
                      value={question.question}
                      onChange={(e) => updateQuestion(question.id, "question", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your question"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Answer Options *</label>
                    <div className="space-y-2">
                      {question.options.map((option, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${question.id}`}
                            checked={question.correctAnswer === oIndex}
                            onChange={() => updateQuestion(question.id, "correctAnswer", oIndex)}
                            className="w-4 h-4 text-blue-600"
                          />
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => updateOption(question.id, oIndex, e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder={`Option ${oIndex + 1}`}
                          />
                          {question.correctAnswer === oIndex && (
                            <span className="text-green-600 font-medium text-sm">Correct</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Explanation (Optional)</label>
                    <input
                      type="text"
                      value={question.explanation || ""}
                      onChange={(e) => updateQuestion(question.id, "explanation", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Explain why this is the correct answer"
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addQuestion}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              <PlusCircle size={20} />
              Add Another Question
            </button>
          </div>
        )}

        {/* Fill in Blanks Content */}
        {activityType === "FILL_IN_BLANKS" && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Text with Blanks</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Text * <span className="text-gray-500">(Use {"{{blank1}}"}, {"{{blank2}}"}, etc. for blanks)</span>
                  </label>
                  <textarea
                    value={fillText}
                    onChange={(e) => setFillText(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                    placeholder="The cat {{blank1}} on the mat. It is {{blank2}}."
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="showWordBank"
                    checked={showWordBank}
                    onChange={(e) => setShowWordBank(e.target.checked)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <label htmlFor="showWordBank" className="text-sm text-gray-700">
                    Show word bank (easier for younger students)
                  </label>
                </div>
              </div>
            </div>

            {blanks.map((blank, index) => (
              <div key={blank.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Blank {index + 1} <span className="text-gray-500 text-sm">({`{{${blank.id}}}`})</span>
                  </h3>
                  {blanks.length > 1 && (
                    <button type="button" onClick={() => removeBlank(blank.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Answer *</label>
                    <input
                      type="text"
                      value={blank.answer}
                      onChange={(e) => updateBlank(blank.id, "answer", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Correct answer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Hint (Optional)</label>
                    <input
                      type="text"
                      value={blank.hint || ""}
                      onChange={(e) => updateBlank(blank.id, "hint", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Starts with 's'"
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addBlank}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              <PlusCircle size={20} />
              Add Another Blank
            </button>
          </div>
        )}

        {/* Matching Content */}
        {activityType === "MATCHING" && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Column Labels (Optional)</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Left Column</label>
                  <input
                    type="text"
                    value={leftLabel}
                    onChange={(e) => setLeftLabel(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., English"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Right Column</label>
                  <input
                    type="text"
                    value={rightLabel}
                    onChange={(e) => setRightLabel(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Spanish"
                  />
                </div>
              </div>
            </div>

            {pairs.map((pair, index) => (
              <div key={pair.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Pair {index + 1}</h3>
                  {pairs.length > 1 && (
                    <button type="button" onClick={() => removePair(pair.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Left *</label>
                    <input
                      type="text"
                      value={pair.left}
                      onChange={(e) => updatePair(pair.id, "left", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Word or phrase"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Right *</label>
                    <input
                      type="text"
                      value={pair.right}
                      onChange={(e) => updatePair(pair.id, "right", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Matching item"
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addPair}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              <PlusCircle size={20} />
              Add Another Pair
            </button>
          </div>
        )}

        {/* Flashcards Content */}
        {activityType === "FLASHCARDS" && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Card Labels</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Front Label</label>
                  <input
                    type="text"
                    value={frontLabel}
                    onChange={(e) => setFrontLabel(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Term"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Back Label</label>
                  <input
                    type="text"
                    value={backLabel}
                    onChange={(e) => setBackLabel(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Definition"
                  />
                </div>
              </div>
            </div>

            {cards.map((card, index) => (
              <div key={card.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Card {index + 1}</h3>
                  {cards.length > 1 && (
                    <button type="button" onClick={() => removeCard(card.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Front *</label>
                    <input
                      type="text"
                      value={card.front}
                      onChange={(e) => updateCard(card.id, "front", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Word or question"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Back *</label>
                    <input
                      type="text"
                      value={card.back}
                      onChange={(e) => updateCard(card.id, "back", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Answer or definition"
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addCard}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              <PlusCircle size={20} />
              Add Another Card
            </button>
          </div>
        )}

        {/* Word Scramble Content */}
        {activityType === "WORD_SCRAMBLE" && (
          <div className="space-y-4">
            {words.map((word, index) => (
              <div key={word.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Word {index + 1}</h3>
                  {words.length > 1 && (
                    <button type="button" onClick={() => removeWord(word.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Word *</label>
                    <input
                      type="text"
                      value={word.word}
                      onChange={(e) => updateWord(word.id, "word", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Word to scramble"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Hint (Optional)</label>
                    <input
                      type="text"
                      value={word.hint || ""}
                      onChange={(e) => updateWord(word.id, "hint", e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., A fruit"
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addWord}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              <PlusCircle size={20} />
              Add Another Word
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            <Save size={20} />
            Save as Draft
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            <Save size={20} />
            {loading ? "Saving..." : "Save & Publish"}
          </button>
        </div>
      </form>
    </div>
  )
}

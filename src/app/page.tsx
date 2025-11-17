import Link from "next/link"
import { GamepadIcon, BookOpen, Volume2, Sparkles } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GamepadIcon className="text-blue-500" size={32} />
            <h1 className="text-2xl font-bold text-gray-900">ESL Games</h1>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Teacher Login
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Learn English Through
            <span className="text-blue-500"> Interactive Games</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Fun and engaging activities to help you practice vocabulary, grammar, listening, and more!
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <FeatureCard
            icon={<BookOpen className="text-blue-500" size={48} />}
            title="Interactive Learning"
            description="Practice with engaging multiple choice quizzes, fill-in-the-blanks, and matching games"
          />
          <FeatureCard
            icon={<Volume2 className="text-purple-500" size={48} />}
            title="Audio Support"
            description="Improve your listening skills with audio-based activities"
          />
          <FeatureCard
            icon={<Sparkles className="text-pink-500" size={48} />}
            title="Instant Feedback"
            description="Get immediate results and learn from your mistakes"
          />
        </div>

        {/* Coming Soon */}
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Activities Coming Soon!
          </h3>
          <p className="text-gray-600 mb-6">
            Our teachers are creating awesome activities for you. Check back soon!
          </p>
          <Link
            href="/activities"
            className="inline-block px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
          >
            Browse Activities
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-600">
          <p>&copy; 2024 ESL Games Platform. Built for teachers and students.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2 text-center">
        {title}
      </h3>
      <p className="text-gray-600 text-center">{description}</p>
    </div>
  )
}

import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { GamepadIcon, ArrowLeft } from "lucide-react"
import MultipleChoicePlayer from "@/components/activities/MultipleChoicePlayer"

export default async function ActivityPlayerPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const activity = await prisma.activity.findUnique({
    where: { slug },
    include: {
      categories: true,
      tags: true,
    },
  })

  if (!activity || !activity.published) {
    notFound()
  }

  // Increment view count
  await prisma.activity.update({
    where: { id: activity.id },
    data: { viewCount: { increment: 1 } },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/activities"
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft size={20} />
            Back to Activities
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Activity Header */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-start justify-between mb-3">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              {activity.type.replace("_", " ")}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              activity.difficulty === "EASY"
                ? "bg-green-100 text-green-700"
                : activity.difficulty === "MEDIUM"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-red-100 text-red-700"
            }`}>
              {activity.difficulty}
            </span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {activity.title}
          </h1>

          {activity.description && (
            <p className="text-gray-600 text-lg">{activity.description}</p>
          )}

          {activity.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {activity.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Activity Player */}
        {activity.type === "MULTIPLE_CHOICE" && (
          <MultipleChoicePlayer
            content={activity.content as any}
            activityId={activity.id}
          />
        )}

        {activity.type !== "MULTIPLE_CHOICE" && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <GamepadIcon className="mx-auto text-gray-400 mb-4" size={64} />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              Activity type not yet implemented
            </h2>
            <p className="text-gray-500">
              This activity type is coming soon!
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

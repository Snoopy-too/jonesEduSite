import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { GamepadIcon } from "lucide-react"

export default async function ActivitiesPage() {
  const activities = await prisma.activity.findMany({
    where: { published: true },
    include: {
      categories: true,
      tags: true,
    },
    orderBy: {
      publishedAt: "desc",
    },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <GamepadIcon className="text-blue-500" size={32} />
            <h1 className="text-2xl font-bold text-gray-900">ESL Games</h1>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">All Activities</h1>

        {activities.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <GamepadIcon className="mx-auto text-gray-400 mb-4" size={64} />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              No activities yet
            </h2>
            <p className="text-gray-500">
              Check back soon! Teachers are creating awesome content for you.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activities.map((activity) => (
              <Link
                key={activity.id}
                href={`/activities/${activity.slug}`}
                className="bg-white rounded-lg shadow hover:shadow-xl transition-shadow p-6"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    {activity.type.replace("_", " ")}
                  </span>
                  <span className="text-sm text-gray-500">
                    {activity.difficulty}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {activity.title}
                </h3>
                <p className="text-gray-600 line-clamp-2">
                  {activity.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {activity.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag.id}
                      className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded"
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

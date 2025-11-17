import { prisma } from "@/lib/prisma"
import { GamepadIcon, Eye, TrendingUp, Users } from "lucide-react"

export default async function AdminDashboard() {
  // Fetch stats
  const [totalActivities, publishedActivities, draftActivities] = await Promise.all([
    prisma.activity.count(),
    prisma.activity.count({ where: { published: true } }),
    prisma.activity.count({ where: { published: false } }),
  ])

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Activities"
          value={totalActivities}
          icon={<GamepadIcon className="text-blue-500" />}
          color="blue"
        />
        <StatCard
          title="Published"
          value={publishedActivities}
          icon={<Eye className="text-green-500" />}
          color="green"
        />
        <StatCard
          title="Drafts"
          value={draftActivities}
          icon={<TrendingUp className="text-yellow-500" />}
          color="yellow"
        />
        <StatCard
          title="Total Views"
          value={0}
          icon={<Users className="text-purple-500" />}
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <QuickActionButton href="/admin/activities/create">
            Create New Activity
          </QuickActionButton>
          <QuickActionButton href="/admin/activities">
            View All Activities
          </QuickActionButton>
          <QuickActionButton href="/admin/media">
            Upload Media
          </QuickActionButton>
        </div>
      </div>

      {/* Getting Started Guide */}
      {totalActivities === 0 && (
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Welcome! Let's get started 🚀
          </h3>
          <p className="text-blue-700 mb-4">
            You haven't created any activities yet. Here's what you can do:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-blue-700">
            <li>Create your first Multiple Choice activity (easiest to start)</li>
            <li>Add some images or audio to your media library</li>
            <li>Publish your activity to make it visible to students</li>
            <li>Share the activity link with your students</li>
          </ol>
        </div>
      )}
    </div>
  )
}

function StatCard({
  title,
  value,
  icon,
  color
}: {
  title: string
  value: number
  icon: React.ReactNode
  color: string
}) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="text-gray-500 text-sm font-medium">{title}</div>
        {icon}
      </div>
      <div className="text-3xl font-bold text-gray-900">{value}</div>
    </div>
  )
}

function QuickActionButton({
  href,
  children
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      className="block px-6 py-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-center font-medium"
    >
      {children}
    </a>
  )
}

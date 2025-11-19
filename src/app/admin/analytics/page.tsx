import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export default async function AnalyticsPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  // Get teacher's activities
  const activities = await prisma.activity.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      title: true,
      type: true,
      viewCount: true,
      playCount: true,
      published: true
    },
    orderBy: { playCount: "desc" }
  })

  // Get classes
  const classes = await prisma.class.findMany({
    where: { teacherId: session.user.id },
    include: {
      _count: {
        select: { students: true }
      }
    }
  })

  // Calculate totals
  const totalViews = activities.reduce((sum, a) => sum + a.viewCount, 0)
  const totalPlays = activities.reduce((sum, a) => sum + a.playCount, 0)
  const totalStudents = classes.reduce((sum, c) => sum + c._count.students, 0)

  return (
    <div className="max-w-6xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Analytics</h1>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <span className="material-symbols-outlined text-blue-500 text-3xl mb-2">visibility</span>
          <p className="text-3xl font-bold text-gray-900">{totalViews}</p>
          <p className="text-sm text-gray-500">Total Views</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <span className="material-symbols-outlined text-green-500 text-3xl mb-2">play_circle</span>
          <p className="text-3xl font-bold text-gray-900">{totalPlays}</p>
          <p className="text-sm text-gray-500">Total Plays</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <span className="material-symbols-outlined text-purple-500 text-3xl mb-2">sports_esports</span>
          <p className="text-3xl font-bold text-gray-900">{activities.length}</p>
          <p className="text-sm text-gray-500">Activities</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <span className="material-symbols-outlined text-orange-500 text-3xl mb-2">groups</span>
          <p className="text-3xl font-bold text-gray-900">{totalStudents}</p>
          <p className="text-sm text-gray-500">Students</p>
        </div>
      </div>

      {/* Top Activities */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Top Activities</h2>
        {activities.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No activities yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Activity</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Type</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Views</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Plays</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Completion Rate</th>
                </tr>
              </thead>
              <tbody>
                {activities.slice(0, 10).map((activity) => {
                  const completionRate = activity.viewCount > 0
                    ? Math.round((activity.playCount / activity.viewCount) * 100)
                    : 0
                  return (
                    <tr key={activity.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <p className="font-medium text-gray-900">{activity.title}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-600 capitalize">
                          {activity.type.toLowerCase().replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-gray-600">{activity.viewCount}</td>
                      <td className="py-3 px-4 text-right text-gray-600">{activity.playCount}</td>
                      <td className="py-3 px-4 text-right">
                        <span className={`font-medium ${
                          completionRate >= 70 ? "text-green-600" :
                          completionRate >= 40 ? "text-yellow-600" :
                          "text-gray-600"
                        }`}>
                          {completionRate}%
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Class Overview */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Classes Overview</h2>
        {classes.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No classes yet</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {classes.map((cls) => (
              <div key={cls.id} className="p-4 border border-gray-200 rounded-lg">
                <h3 className="font-semibold text-gray-900">{cls.name}</h3>
                <p className="text-sm text-gray-500">{cls.gradeLevel || "No grade level"}</p>
                <div className="mt-2 flex items-center gap-4 text-sm">
                  <span className="text-gray-600">
                    {cls._count.students} students
                  </span>
                  <span className="text-gray-400">
                    Code: {cls.joinCode}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

type StudentData = {
  id: string
  username: string
  displayName: string
  avatar: string
  totalXp: number
  level: number
  streak: number
  classes: { id: string; name: string; gradeLevel: string | null }[]
  achievements: any[]
  recentProgress: any[]
}

const avatarColors: Record<string, string> = {
  fox: "bg-orange-400",
  bear: "bg-amber-600",
  rabbit: "bg-pink-400",
  owl: "bg-purple-400",
  cat: "bg-gray-400",
  dog: "bg-yellow-400",
  panda: "bg-gray-800",
  lion: "bg-yellow-600",
}

// XP required for each level
const xpForLevel = (level: number) => level * 100

export default function StudentDashboard() {
  const router = useRouter()
  const [student, setStudent] = useState<StudentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [showJoinClass, setShowJoinClass] = useState(false)
  const [joinCode, setJoinCode] = useState("")
  const [joinError, setJoinError] = useState("")

  useEffect(() => {
    fetchStudent()
  }, [])

  const fetchStudent = async () => {
    try {
      const res = await fetch("/api/students/me")
      if (res.status === 401) {
        router.push("/play")
        return
      }
      if (res.ok) {
        const data = await res.json()
        setStudent(data)
      }
    } catch (error) {
      console.error("Error fetching student:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/students/logout", { method: "POST" })
    router.push("/play")
  }

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault()
    setJoinError("")

    try {
      const res = await fetch("/api/students/join-class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ joinCode })
      })

      const data = await res.json()

      if (!res.ok) {
        setJoinError(data.error)
        return
      }

      setShowJoinClass(false)
      setJoinCode("")
      fetchStudent()
    } catch (error) {
      setJoinError("Failed to join class")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  if (!student) {
    return null
  }

  const currentLevelXp = xpForLevel(student.level)
  const nextLevelXp = xpForLevel(student.level + 1)
  const xpProgress = ((student.totalXp % 100) / 100) * 100

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <div className="layout-container flex h-full grow flex-col">
        <div className="px-4 sm:px-8 md:px-20 lg:px-40 flex flex-1 justify-center py-5">
          <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
            {/* Header */}
            <header className="flex items-center justify-between py-3 mb-6">
              <Link href="/" className="flex items-center gap-4 text-white">
                <div className="size-6 text-primary">
                  <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M36.7273 44C33.9891 44 31.6043 39.8386 30.3636 33.69C29.123 39.8386 26.7382 44 24 44C21.2618 44 18.877 39.8386 17.6364 33.69C16.3957 39.8386 14.0109 44 11.2727 44C7.25611 44 4 35.0457 4 24C4 12.9543 7.25611 4 11.2727 4C14.0109 4 16.3957 8.16144 17.6364 14.31C18.877 8.16144 21.2618 4 24 4C26.7382 4 29.123 8.16144 30.3636 14.31C31.6043 8.16144 33.9891 4 36.7273 4C40.7439 4 44 12.9543 44 24C44 35.0457 40.7439 44 36.7273 44Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
                <h2 className="text-white text-lg font-bold hidden sm:block">My Dashboard</h2>
              </Link>
              <button
                onClick={handleLogout}
                className="text-white/70 hover:text-white text-sm"
              >
                Sign Out
              </button>
            </header>

            {/* Profile Card */}
            <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-6 mb-6">
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-20 h-20 ${avatarColors[student.avatar]} rounded-2xl flex items-center justify-center text-white text-3xl font-bold`}>
                  {student.displayName.charAt(0)}
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-white">{student.displayName}</h1>
                  <p className="text-white/60">@{student.username}</p>
                </div>
                {student.streak > 0 && (
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-orange-400 animate-flame">
                      <span className="material-symbols-outlined text-3xl">local_fire_department</span>
                      <span className="text-2xl font-bold">{student.streak}</span>
                    </div>
                    <p className="text-xs text-orange-400/70">Day Streak</p>
                  </div>
                )}
              </div>

              {/* Level Progress */}
              <div className="bg-[#112111] border border-[#346534] rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">military_tech</span>
                    <span className="font-bold text-white">Level {student.level}</span>
                  </div>
                  <span className="text-sm text-white/60">
                    {student.totalXp} XP total
                  </span>
                </div>
                <div className="w-full bg-[#244724] rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-primary h-4 rounded-full transition-all duration-500"
                    style={{ width: `${xpProgress}%` }}
                  />
                </div>
                <p className="text-xs text-white/50 mt-1 text-right">
                  {100 - (student.totalXp % 100)} XP to next level
                </p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-4 text-center">
                <span className="material-symbols-outlined text-primary text-3xl mb-1">emoji_events</span>
                <p className="text-2xl font-bold text-white">{student.totalXp}</p>
                <p className="text-xs text-white/60">Total XP</p>
              </div>
              <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-4 text-center">
                <span className="material-symbols-outlined text-yellow-400 text-3xl mb-1">stars</span>
                <p className="text-2xl font-bold text-white">{student.achievements.length}</p>
                <p className="text-xs text-white/60">Badges</p>
              </div>
              <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-4 text-center">
                <span className="material-symbols-outlined text-blue-400 text-3xl mb-1">school</span>
                <p className="text-2xl font-bold text-white">{student.classes.length}</p>
                <p className="text-xs text-white/60">Classes</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <Link
                href="/activities"
                className="flex items-center justify-center gap-2 bg-primary text-[#112111] rounded-xl p-4 font-bold transition-transform hover:scale-105"
              >
                <span className="material-symbols-outlined">play_circle</span>
                <span>Play Activities</span>
              </Link>
              <button
                onClick={() => setShowJoinClass(true)}
                className="flex items-center justify-center gap-2 bg-[#244724] text-white rounded-xl p-4 font-bold border border-[#346534] transition-transform hover:scale-105"
              >
                <span className="material-symbols-outlined">group_add</span>
                <span>Join Class</span>
              </button>
            </div>

            {/* My Classes */}
            <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-6 mb-6">
              <h2 className="text-lg font-bold text-white mb-4">My Classes</h2>
              {student.classes.length === 0 ? (
                <div className="text-center py-6 text-white/60">
                  <span className="material-symbols-outlined text-4xl mb-2">school</span>
                  <p>No classes yet</p>
                  <button
                    onClick={() => setShowJoinClass(true)}
                    className="text-primary hover:text-primary/80 mt-2"
                  >
                    Join a class
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {student.classes.map((cls) => (
                    <div
                      key={cls.id}
                      className="flex items-center justify-between p-3 bg-[#112111] border border-[#346534] rounded-xl"
                    >
                      <div>
                        <p className="font-medium text-white">{cls.name}</p>
                        {cls.gradeLevel && (
                          <p className="text-sm text-white/60">{cls.gradeLevel}</p>
                        )}
                      </div>
                      <span className="material-symbols-outlined text-primary">chevron_right</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Activity */}
            <div className="bg-[#244724]/60 border border-[#346534] rounded-xl p-6">
              <h2 className="text-lg font-bold text-white mb-4">Recent Activity</h2>
              {student.recentProgress.length === 0 ? (
                <div className="text-center py-6 text-white/60">
                  <span className="material-symbols-outlined text-4xl mb-2">history</span>
                  <p>No activities completed yet</p>
                  <Link href="/activities" className="text-primary hover:text-primary/80 mt-2 inline-block">
                    Start playing!
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {student.recentProgress.map((progress: any) => (
                    <div
                      key={progress.id}
                      className="flex items-center justify-between p-3 bg-[#112111] border border-[#346534] rounded-xl"
                    >
                      <div>
                        <p className="font-medium text-white">{progress.activity.title}</p>
                        <p className="text-sm text-white/60">
                          Score: {progress.score}/{progress.maxScore} ({progress.percentage}%)
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-primary font-bold">+{progress.xpEarned} XP</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Join Class Modal */}
      {showJoinClass && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#244724] border border-[#346534] rounded-xl p-6 w-full max-w-sm">
            <h2 className="text-xl font-bold text-white mb-4">Join a Class</h2>
            <form onSubmit={handleJoinClass}>
              {joinError && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-3 py-2 rounded-lg mb-4 text-sm">
                  {joinError}
                </div>
              )}
              <div className="mb-4">
                <label className="block text-sm font-bold text-white/80 mb-2">
                  Enter Class Code
                </label>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 bg-[#112111] border border-[#346534] rounded-xl text-white text-center text-2xl tracking-widest placeholder-white/40 focus:border-primary focus:outline-none"
                  placeholder="ABCD12"
                  maxLength={6}
                  required
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowJoinClass(false)
                    setJoinCode("")
                    setJoinError("")
                  }}
                  className="flex-1 py-3 border border-[#346534] text-white rounded-xl hover:bg-[#346534]/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-primary text-[#112111] rounded-xl font-bold hover:bg-primary/90"
                >
                  Join
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

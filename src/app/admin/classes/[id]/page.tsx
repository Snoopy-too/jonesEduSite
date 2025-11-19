"use client"

import { useState, useEffect, use } from "react"
import Link from "next/link"
import { ArrowLeft, Users, Trophy, Flame, UserMinus } from "lucide-react"

type Student = {
  id: string
  username: string
  displayName: string
  avatar: string
  totalXp: number
  level: number
  streak: number
}

type Assignment = {
  id: string
  dueDate: string | null
  isRequired: boolean
  activity: {
    id: string
    title: string
    type: string
    difficulty: string
  }
}

type ClassData = {
  id: string
  name: string
  description: string | null
  joinCode: string
  gradeLevel: string | null
  students: { student: Student }[]
  assignments: Assignment[]
}

export default function ClassDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [classData, setClassData] = useState<ClassData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchClass()
  }, [id])

  const fetchClass = async () => {
    try {
      const res = await fetch(`/api/classes/${id}`)
      if (res.ok) {
        const data = await res.json()
        setClassData(data)
      }
    } catch (error) {
      console.error("Error fetching class:", error)
    } finally {
      setLoading(false)
    }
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading class...</div>
      </div>
    )
  }

  if (!classData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Class not found</p>
        <Link href="/admin/classes" className="text-blue-500 hover:underline mt-2 inline-block">
          Back to Classes
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl">
      <Link
        href="/admin/classes"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft size={20} />
        Back to Classes
      </Link>

      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{classData.name}</h1>
            {classData.gradeLevel && (
              <p className="text-gray-500 mt-1">{classData.gradeLevel}</p>
            )}
            {classData.description && (
              <p className="text-gray-600 mt-2">{classData.description}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500 mb-1">Join Code</p>
            <p className="text-3xl font-mono font-bold tracking-wider text-blue-600">
              {classData.joinCode}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <Users className="mx-auto text-blue-500 mb-2" size={24} />
          <p className="text-2xl font-bold text-gray-900">{classData.students.length}</p>
          <p className="text-sm text-gray-500">Students</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <Trophy className="mx-auto text-yellow-500 mb-2" size={24} />
          <p className="text-2xl font-bold text-gray-900">
            {classData.students.reduce((sum, s) => sum + s.student.totalXp, 0)}
          </p>
          <p className="text-sm text-gray-500">Total XP</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <Flame className="mx-auto text-orange-500 mb-2" size={24} />
          <p className="text-2xl font-bold text-gray-900">
            {Math.max(...classData.students.map(s => s.student.streak), 0)}
          </p>
          <p className="text-sm text-gray-500">Best Streak</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <span className="material-symbols-outlined text-green-500 mb-2">assignment</span>
          <p className="text-2xl font-bold text-gray-900">{classData.assignments.length}</p>
          <p className="text-sm text-gray-500">Assignments</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Students */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Students</h2>
          {classData.students.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="mx-auto mb-2" size={32} />
              <p>No students yet</p>
              <p className="text-sm mt-1">Share the join code: <strong>{classData.joinCode}</strong></p>
            </div>
          ) : (
            <div className="space-y-3">
              {classData.students
                .sort((a, b) => b.student.totalXp - a.student.totalXp)
                .map((enrollment, index) => (
                  <div key={enrollment.student.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                    <span className="text-gray-400 font-medium w-6">{index + 1}</span>
                    <div className={`w-10 h-10 ${avatarColors[enrollment.student.avatar] || "bg-gray-400"} rounded-full flex items-center justify-center text-white text-lg`}>
                      {enrollment.student.displayName.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{enrollment.student.displayName}</p>
                      <p className="text-sm text-gray-500">@{enrollment.student.username}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{enrollment.student.totalXp} XP</p>
                      <p className="text-xs text-gray-500">Level {enrollment.student.level}</p>
                    </div>
                    {enrollment.student.streak > 0 && (
                      <div className="flex items-center gap-1 text-orange-500">
                        <Flame size={16} />
                        <span className="text-sm font-medium">{enrollment.student.streak}</span>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Assignments */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Assignments</h2>
            <Link
              href={`/admin/classes/${id}/assign`}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              + Assign Activity
            </Link>
          </div>
          {classData.assignments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <span className="material-symbols-outlined text-4xl mb-2">assignment</span>
              <p>No assignments yet</p>
              <Link
                href={`/admin/classes/${id}/assign`}
                className="text-sm text-blue-600 hover:underline mt-1 inline-block"
              >
                Assign an activity
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {classData.assignments.map((assignment) => (
                <div key={assignment.id} className="p-3 border border-gray-200 rounded-lg">
                  <p className="font-medium text-gray-900">{assignment.activity.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                    <span className="capitalize">{assignment.activity.type.toLowerCase().replace("_", " ")}</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      assignment.activity.difficulty === "EASY" ? "bg-green-100 text-green-700" :
                      assignment.activity.difficulty === "MEDIUM" ? "bg-yellow-100 text-yellow-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                      {assignment.activity.difficulty}
                    </span>
                    {assignment.dueDate && (
                      <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
